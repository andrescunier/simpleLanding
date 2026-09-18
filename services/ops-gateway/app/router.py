"""Intent router: tenant-by-phone → Tier1/2 → Hermes Tier3 + schedule."""
from __future__ import annotations

import contextvars
import json
import logging
import re
import time
import uuid
from typing import Optional

from . import agents as agents_mod
from . import campaign as campaign_mod
from . import composer
from . import db
from . import interlocutor as interlocutor_mod
from . import refs
from . import skill_agents
from . import skill_loader
from . import social as social_mod
from .audit import AUDIT
from .bots import BotConfig, get_bot
from .classify import ExtractedIntent, classify_text
from .country import resolve_account_country
from .erp import ErpFacade, extract_order_number, extract_sku_candidates
from .hub import (
    ANDI_PHONE_INSTANCE,
    AGENT_SLUG_ALIASES,
    ACTOR_SKILL,
    HubActor,
    actor_skill,
    dashboard_mesa_key,
    group_session_key,
    is_signed_echo,
    parse_mention,
    parse_use_short,
    prefix_reply,
    resolve_actor,
)
from .lead import notify_admin_lead, sales_pitch
from .mcp_client import McpError
from . import mesa as mesa_mod
from .models import ConfirmRequest, ConfirmResponse, PendingWrite, TurnRequest, TurnResponse
from .pending import STORE
from .scheduler import CANCEL_RE, parse_schedule
from .tenant import TenantResolution, resolve_tenant

logger = logging.getLogger("ops_gateway.router")

_HUB_ACTOR: contextvars.ContextVar[Optional[HubActor]] = contextvars.ContextVar(
    "hub_actor", default=None
)
_HUB_GROUP: contextvars.ContextVar[bool] = contextvars.ContextVar("hub_group", default=False)
_HUB_CHANNEL: contextvars.ContextVar[str] = contextvars.ContextVar("hub_channel", default="whatsapp")
_MESA_MODE: contextvars.ContextVar[bool] = contextvars.ContextVar("mesa_mode", default=False)

CONFIRM_RE = re.compile(
    r"^\s*confirm(?:ar)?\s+pedido\s+([A-Fa-f0-9]{4})\s*$",
    re.I,
)

HERMES_INTENTS = {
    "draft_message",
    "public_research",
    "multi_step_ops",
    "deep_vision",
    "unknown_after_clarify",
    "market_brief",
}


def _session_id(phone: str) -> str:
    """Session id: phone digits, or g… / dash… / gacct… keys."""
    return db.session_pk(phone)


def _combined_text(req: TurnRequest) -> str:
    parts = []
    if req.media_text:
        parts.append(str(req.media_text).strip())
    if req.text:
        parts.append(str(req.text).strip())
    return "\n".join(p for p in parts if p).strip()


def _hermes_prompt(
    bot: BotConfig,
    *,
    account_id: str,
    account_slug: Optional[str],
    text: str,
    media: str,
    reason: str,
    agent_name: Optional[str] = None,
    agent_system: Optional[str] = None,
    agent_type: Optional[str] = None,
    skill_id: Optional[str] = None,
    interlocutor_profile: Optional[dict] = None,
    session_phone: Optional[str] = None,
) -> str:
    country = resolve_account_country(account_id)
    parts = [
        f"Sos {bot.name} ops WhatsApp (hub del tenant).",
        f"account_id FIJO de esta sesión: {account_id}"
        + (f" (slug {account_slug})" if account_slug else ""),
        "session_id = interlocutor. En grupo WhatsApp el grupo es UNA persona (ficha compartida); los que escriben son turnos.",
        "REGLA #1 — NUNCA INVENTAR DATOS ERP. Solo hechos de tools MCP.",
        refs.country_rule_block(country.country_code, country.label),
        "Usá MCP simple-gestion solo con ese account_id. Podés web_search para info pública citando fuente oficial del país.",
        "Borradores: prefijá con 'Borrador:' y no mezcles datos ERP no verificados.",
        "El hub controla skills (legal/contable/mercado) y el agente de redes de la misma cuenta Simple.",
    ]
    if interlocutor_profile:
        parts.append(interlocutor_mod.profile_summary_for_prompt(interlocutor_profile))
    if session_phone:
        thread = db.get_mesa_thread(session_phone)[-8:]
        bits = []
        for row in thread:
            if not isinstance(row, dict):
                continue
            who = row.get("agent") or row.get("role") or "?"
            snippet = str(row.get("text") or "").strip().replace("\n", " ")[:180]
            if snippet:
                bits.append(f"{who}: {snippet}")
        if bits:
            parts.append("Hilo de mesa reciente:\n" + "\n".join(bits))
    active_skill = skill_id or skill_agents.skill_id_from_agent(
        {"agent_type": agent_type, "slug": agent_name or "", "config": {}}
    )
    if active_skill:
        block = skill_loader.skill_prompt_block(
            active_skill,
            country_code=country.country_code,
            country_label=country.label,
        )
        if block:
            parts.append(block)
    if agent_name or agent_system:
        parts.append(f"Agente activo del tenant: {agent_name or 'custom'}"
                     + (f" [{agent_type}]" if agent_type else "") + ".")
        if agent_type == social_mod.SOCIAL_AGENT_TYPE or (
            agent_name and "redes" in (agent_name or "").lower()
        ):
            parts.append(
                "MODO REDES: solo borradores; no publiques sin CONFIRMAR REDES; "
                f"cumplí publicidad de {country.label}; account_id fijo."
            )
        if agent_system and not active_skill:
            parts.append("Instrucciones del agente (no pisan la Regla #1 ni el account_id ni el país):")
            parts.append(agent_system[:3500])
        elif agent_system and active_skill:
            # skill pack already injected; keep short agent note
            parts.append(f"Agente skill vinculado: {agent_name}.")
    parts.extend(
        [
            f"Motivo de escalamiento: {reason}",
            f"Media: {media}" if media else "",
            "Usuario:",
            text or "[sin texto]",
        ]
    )
    return "\n".join(p for p in parts if p)


def _base_resp(
    *,
    tier: str,
    intent: str,
    reply: str,
    phone: str,
    trace_id: str,
    account_id: Optional[str] = None,
    account_slug: Optional[str] = None,
    ok: bool = True,
    facts=None,
    pending=None,
    escalated: bool = False,
    hermes_prompt: Optional[str] = None,
    error: Optional[str] = None,
    user_type: Optional[str] = None,
    person_id: Optional[str] = None,
    display_name: Optional[str] = None,
    active_agent: Optional[str] = None,
    silent: bool = False,
) -> TurnResponse:
    return TurnResponse(
        ok=ok,
        tier=tier,  # type: ignore[arg-type]
        intent=intent,
        reply_text=reply,
        facts_used=facts or [],
        pending_write=pending,
        escalated_to_hermes=escalated,
        hermes_prompt=hermes_prompt,
        hermes_session_id=_session_id(phone),
        selected_account_id=account_id,
        selected_account_slug=account_slug,
        user_type=user_type,
        person_id=person_id,
        display_name=display_name,
        active_agent=active_agent,
        silent=silent,
        trace_id=trace_id,
        error=error,
    )


def addressed_actor(req: TurnRequest, text: str | None = None) -> tuple[Optional[HubActor], str]:
    """Destinatario único del turno: mención en el texto o `target_agent` explícito.

    Devuelve (actor, texto_sin_mención). Si no hay destinatario, (None, texto).
    """
    raw = (text if text is not None else (req.text or "")).strip()
    mentioned, remainder = parse_mention(raw)
    if mentioned:
        return mentioned, remainder
    explicit = resolve_actor((req.target_agent or "").strip() or None)
    if explicit:
        return explicit, raw
    return None, raw


async def handle_turn(req: TurnRequest) -> TurnResponse:
    resp = await _handle_turn_core(req)
    try:
        if mesa_mod.should_mesa(req, resp):
            speaker = (req.push_name or resp.display_name or "").strip()
            mentioned, _ = addressed_actor(req)
            session_phone = db.session_pk(resp.hermes_session_id or req.phone)
            resp = await mesa_mod.expand(
                req,
                resp,
                session_phone=session_phone,
                speaker=speaker,
                mentioned=mentioned,
            )
        elif (
            req.hub
            and not req.is_group
            and (req.channel or "whatsapp") != "dashboard"
            and resp.ok
            and not resp.silent
            and resp.reply_text
            and resp.intent not in ("select_account", "lead_sales", "group_silence")
        ):
            ctx = (db.get_session(resp.hermes_session_id or req.phone) or {}).get("context_json") or {}
            if not ctx.get("mesa_nudge"):
                resp.reply_text = (resp.reply_text or "").rstrip() + "\n\n" + mesa_mod.group_nudge()
                db.save_session(resp.hermes_session_id or req.phone, context={"mesa_nudge": True})
    except Exception:  # noqa: BLE001
        logger.exception("mesa expand failed")
    actor = _HUB_ACTOR.get()
    if actor and _HUB_GROUP.get() and resp.reply_text and not resp.silent and not resp.replies:
        resp.reply_text = prefix_reply(resp.reply_text, actor=actor, is_group=True)
    if actor and not resp.active_agent:
        resp.active_agent = actor.display
    return resp


async def _handle_turn_core(req: TurnRequest) -> TurnResponse:
    started = time.time()
    trace_id = uuid.uuid4().hex[:16]
    channel = (req.channel or "whatsapp").strip().lower()
    if channel not in ("whatsapp", "dashboard"):
        channel = "whatsapp"
    _HUB_CHANNEL.set(channel)
    mesa_group = bool(req.hub and (req.is_group or channel == "dashboard"))
    _HUB_GROUP.set(bool(req.is_group) or mesa_group)
    _MESA_MODE.set(mesa_group)

    bot = get_bot(req.bot)
    ident_phone = db.normalize_phone(req.phone)
    if channel == "dashboard":
        session_phone = dashboard_mesa_key(req.account_id or "")
        phone = session_phone
    elif req.hub and req.is_group:
        session_phone = group_session_key(req.group_jid or req.reply_jid or "")
        phone = session_phone
    else:
        phone = ident_phone
        session_phone = ident_phone

    text = _combined_text(req)
    media = (req.media_text or "").strip()
    raw_text = (req.text or "").strip()
    if req.hub and is_signed_echo(raw_text):
        resp = _base_resp(
            tier="1",
            intent="group_silence",
            reply="",
            phone=phone,
            trace_id=trace_id,
            silent=True,
        )
        _audit(resp, bot.name, phone, started)
        return resp

    mentioned, remainder = addressed_actor(req, raw_text or text)
    hub_actor = mentioned or resolve_actor(req.default_agent) or resolve_actor(req.bot)
    if not mentioned and not req.is_group:
        hub_actor = hub_actor or resolve_actor("augusto")
    if mentioned:
        raw_text = remainder
        text = "\n".join(p for p in (media, remainder) if p).strip()
        bot = get_bot(mentioned.bot)
        req.bot = mentioned.bot
    elif req.is_group and not mentioned:
        hub_actor = resolve_actor(req.default_agent) or hub_actor or resolve_actor("augusto")
        if hub_actor:
            bot = get_bot(hub_actor.bot)
            req.bot = hub_actor.bot
    _HUB_ACTOR.set(hub_actor)

    if req.hub and channel == "whatsapp":
        req.evolution_instance = ANDI_PHONE_INSTANCE

    use_short = parse_use_short(raw_text)
    # DIAP sorteo: only the dedicated sorteo bot (landing 1:1). Hub / dashboard never.
    if (
        channel != "dashboard"
        and not req.hub
        and bot.name in ("augusto", "francisco", "sorteo")
        and campaign_mod.is_sorteo_message(raw_text or text)
    ):
        try:
            reply = await campaign_mod.handle_sorteo_turn(
                text=raw_text or text,
                phone=phone,
                evolution_instance=bot.evolution_instance,
            )
            if reply:
                resp = _base_resp(
                    tier="1",
                    intent="campaign_sorteo",
                    reply=reply,
                    phone=phone,
                    trace_id=trace_id,
                    ok=True,
                )
                _audit(resp, bot.name, phone, started)
                return resp
        except Exception as e:  # noqa: BLE001
            logger.exception("campaign sorteo failed")
            resp = _base_resp(
                tier="1",
                intent="campaign_sorteo",
                reply=(
                    "No pude registrar tu participación ahora. "
                    f"Reintentá en un momento o pedile ayuda al admin. ({str(e)[:120]})"
                ),
                phone=phone,
                trace_id=trace_id,
                ok=False,
                error=str(e)[:200],
            )
            _audit(resp, bot.name, phone, started)
            return resp

    # Step 1: phone → Simple identity (people/users/partners) + ops map override
    if channel == "dashboard":
        aid = (req.account_id or "").strip()
        if not aid:
            resp = _base_resp(
                tier="1",
                intent="select_account",
                reply="Elegí una cuenta en el selector del dashboard antes de hablar con el elenco.",
                phone=phone,
                trace_id=trace_id,
                ok=False,
            )
            _audit(resp, bot.name, phone, started)
            return resp
        slug = (req.account_slug or "").strip() or db.account_slug_for_id(aid)

        resolution = TenantResolution(
            status="ok",
            phone=phone,
            account_id=aid,
            account_slug=slug,
            user_type="staff",
            user_id=req.user_id,
            display_name=req.push_name,
        )
    elif req.hub and req.is_group and (req.account_id or "").strip():
        aid = req.account_id.strip()
        slug = (req.account_slug or "").strip() or db.account_slug_for_id(aid)
        resolution = TenantResolution(
            status="ok",
            phone=ident_phone,
            account_id=aid,
            account_slug=slug,
            user_type="staff",
            display_name=req.push_name,
        )
    else:
        resolution = resolve_tenant(ident_phone, raw_text, session_phone=phone)
    ident_ctx = {
        "mode": "lead" if resolution.status == "lead" else "ops",
        "bot": bot.name,
        "identity": resolution.identity or {},
        "user_type": resolution.user_type,
        "person_id": resolution.person_id,
        "user_id": resolution.user_id,
        "display_name": resolution.display_name,
    }

    if resolution.status == "lead":
        # Sales mode — capture interlocutor + notify admin (cooldown)
        profile = await interlocutor_mod.update_from_turn(
            phone,
            raw_text or text,
            push_name=req.push_name,
            display_name=resolution.display_name,
            person_id=resolution.person_id,
            user_type=resolution.user_type,
            last_intent="lead_sales",
        )
        # ficha commands in lead mode
        low_lead = raw_text.lower().strip()
        if re.fullmatch(r"(mi\s+ficha|qui[eé]n\s+soy|quien\s+soy)", low_lead):
            resp = _base_resp(
                tier="1",
                intent="interlocutor_profile",
                reply=interlocutor_mod.format_profile(profile),
                phone=phone,
                trace_id=trace_id,
                user_type=resolution.user_type,
                person_id=resolution.person_id,
                display_name=resolution.display_name,
            )
            _audit(resp, bot.name, phone, started)
            return resp
        if re.fullmatch(r"olvidar\s+ficha", low_lead):
            db.delete_interlocutor(phone)
            resp = _base_resp(
                tier="1",
                intent="interlocutor_clear",
                reply="Listo, borré tu ficha en este chat.",
                phone=phone,
                trace_id=trace_id,
            )
            _audit(resp, bot.name, phone, started)
            return resp

        db.save_session(phone, context={**ident_ctx, "interlocutor": profile})
        if channel == "dashboard":
            alert_status = "skipped"
        else:
            alert_status = await notify_admin_lead(
                phone=ident_phone if ident_phone != "unknown" else phone,
                text=raw_text or text,
                trace_id=trace_id,
                push_name=req.push_name or resolution.display_name,
                bot=bot.name,
                profile_summary=interlocutor_mod.lead_admin_summary(profile, raw_text or text),
            )
        pitch = sales_pitch()
        if resolution.display_name or (profile.get("fields") or {}).get("preferred_name"):
            who = resolution.display_name or profile["fields"].get("preferred_name")
            pitch = f"Hola {who}.\n\n" + pitch
        follow = interlocutor_mod.next_lead_question(profile)
        if follow:
            pitch += f"\n\n{follow}"
            profile["lead_slot_asked"] = follow
            db.save_interlocutor(phone, profile)
        if alert_status == "cooldown":
            pitch += "\n\n(Ya avisamos al admin hace poco; te van a contactar.)"
        elif alert_status == "failed":
            pitch += "\n\n(Quedó registrado el interés; el aviso al admin se reintentará.)"
        resp = _base_resp(
            tier="1",
            intent="lead_sales",
            reply=pitch,
            phone=phone,
            trace_id=trace_id,
            ok=True,
            user_type=resolution.user_type,
            person_id=resolution.person_id,
            display_name=resolution.display_name,
        )
        _audit(resp, bot.name, phone, started)
        return resp

    if resolution.status == "clarify":
        db.save_session(phone, context=ident_ctx)
        resp = _base_resp(
            tier="1",
            intent="select_account",
            reply=resolution.reply_text or "Elegí una cuenta.",
            phone=phone,
            trace_id=trace_id,
            user_type=resolution.user_type,
            person_id=resolution.person_id,
            display_name=resolution.display_name,
        )
        _audit(resp, bot.name, phone, started)
        return resp

    account_id = resolution.account_id
    account_slug = resolution.account_slug
    assert account_id

    # Pure account-selection ack (user just picked a number)
    if resolution.reply_text and re.match(
        r"^\s*(?:cuenta|tenant|usar)?\s*#?\s*\d{1,2}\s*$|"
        r"^\s*cuenta\s+[a-z0-9_-]{2,64}\s*$",
        raw_text,
        re.I,
    ):
        resp = _base_resp(
            tier="1",
            intent="select_account",
            reply=resolution.reply_text,
            phone=phone,
            trace_id=trace_id,
            account_id=account_id,
            account_slug=account_slug,
            user_type=resolution.user_type,
            person_id=resolution.person_id,
            display_name=resolution.display_name,
        )
        _audit(resp, bot.name, phone, started)
        return resp

    country = resolve_account_country(account_id)
    sess_pre = db.get_session(phone) or {}
    ctx_pre = dict(sess_pre.get("context_json") or {})
    active_skill_hint = ctx_pre.get("active_skill") or skill_agents.skill_id_from_agent(
        {
            "agent_type": ctx_pre.get("active_agent_type"),
            "slug": ctx_pre.get("active_agent_slug") or "",
            "config": {},
        }
    )
    profile = await interlocutor_mod.update_from_turn(
        phone,
        raw_text or text,
        push_name=req.push_name,
        display_name=resolution.display_name,
        person_id=resolution.person_id,
        user_type=resolution.user_type,
        account_id=account_id,
        active_skill=active_skill_hint,
    )
    if mesa_group:
        profile["kind"] = "group"
        profile["last_speaker"] = (req.push_name or "").strip() or ident_phone
        profile["last_speaker_phone"] = ident_phone
        db.save_interlocutor(phone, profile, account_id=account_id)
    db.save_session(
        phone,
        selected_account_id=account_id,
        selected_slug=account_slug,
        context={
            **ident_ctx,
            "mode": "ops",
            "reply_jid": req.reply_jid,
            "evolution_instance": (
                ANDI_PHONE_INSTANCE
                if req.hub and channel == "whatsapp"
                else (req.evolution_instance or bot.evolution_instance)
            ),
            "country_code": country.country_code,
            "country_label": country.label,
            "interlocutor": profile,
            "active_skill": active_skill_hint,
            "group_person": mesa_group,
            "last_speaker_phone": ident_phone,
        },
    )
    sess = db.get_session(phone) or {}
    ctx = dict(sess.get("context_json") or {})
    if hub_actor and hub_actor.id == "sofia":
        social_mod.ensure_social_agent(account_id, account_slug=account_slug)
        sofia_row = agents_mod.resolve_agent_choice(
            account_id, AGENT_SLUG_ALIASES.get("sofia", "redes-sociales")
        )
        if sofia_row:
            ctx["active_agent_id"] = sofia_row["id"]
            ctx["active_agent_slug"] = sofia_row.get("slug")
            ctx["active_agent_name"] = sofia_row.get("name")
            ctx["active_agent_type"] = sofia_row.get("agent_type")
            db.save_session(phone, context={k: ctx[k] for k in (
                "active_agent_id", "active_agent_slug", "active_agent_name", "active_agent_type"
            )})
    if hub_actor:
        sid = actor_skill(hub_actor.id) or ACTOR_SKILL.get(hub_actor.id)
        if sid:
            db.save_session(phone, context={"active_skill": sid})

    # Interlocutor profile commands
    low_cmd = raw_text.lower().strip()
    if re.fullmatch(r"(mi\s+ficha|qui[eé]n\s+soy|quien\s+soy)", low_cmd):
        resp = _base_resp(
            tier="1",
            intent="interlocutor_profile",
            reply=interlocutor_mod.format_profile(profile),
            phone=phone,
            trace_id=trace_id,
            account_id=account_id,
            account_slug=account_slug,
            user_type=resolution.user_type,
            person_id=resolution.person_id,
            display_name=resolution.display_name,
        )
        _audit(resp, bot.name, phone, started)
        return resp
    if re.fullmatch(r"olvidar\s+ficha", low_cmd):
        db.delete_interlocutor(phone)
        db.save_session(phone, context={"interlocutor": interlocutor_mod.empty_profile()})
        resp = _base_resp(
            tier="1",
            intent="interlocutor_clear",
            reply="Listo, borré tu ficha en este chat.",
            phone=phone,
            trace_id=trace_id,
            account_id=account_id,
            account_slug=account_slug,
        )
        _audit(resp, bot.name, phone, started)
        return resp

    # Social media agent supervision (linked to Simple account)
    social_cmd = social_mod.parse_social_command(raw_text)
    if social_cmd:
        resp = await _handle_social(
            bot,
            phone,
            account_id,
            account_slug,
            social_cmd[0],
            social_cmd[1],
            trace_id,
            country,
        )
        _audit(resp, bot.name, phone, started)
        return resp

    # Agent hub
    if re.search(r"\b(qu[eé]\s+agentes|listar\s+agentes|mis\s+agentes)\b", raw_text.lower()):
        social_mod.ensure_social_agent(account_id, account_slug=account_slug)
        skill_agents.ensure_skill_agents(account_id, account_slug=account_slug)
        ags = agents_mod.list_agents(account_id)
        resp = _base_resp(
            tier="1",
            intent="list_agents",
            reply=agents_mod.format_agents(ags, active_id=ctx.get("active_agent_id")),
            phone=phone,
            trace_id=trace_id,
            account_id=account_id,
            account_slug=account_slug,
            user_type=resolution.user_type,
            person_id=resolution.person_id,
            display_name=resolution.display_name,
        )
        _audit(resp, bot.name, phone, started)
        return resp

    # Shortcut: usar agente legal|contable|mercado
    m_skill = re.match(
        r"^\s*(?:usar|activ[ae])\s+agente\s+(legal|contable|contabilidad|mercado|analista)\s*$",
        raw_text,
        flags=re.I,
    )
    if m_skill:
        sid = skill_loader.resolve_skill_id(m_skill.group(1))
        skill_agents.ensure_skill_agents(account_id, account_slug=account_slug)
        if sid:
            use_choice = skill_loader.SLUG_BY_SKILL[sid]
        else:
            use_choice = None
    else:
        use_choice = agents_mod.parse_use_agent(raw_text)
        if not use_choice and use_short:
            use_choice = AGENT_SLUG_ALIASES.get(use_short.id) or use_short.id

    if use_choice:
        skill_agents.ensure_skill_agents(account_id, account_slug=account_slug)
        chosen = agents_mod.resolve_agent_choice(account_id, use_choice)
        if not chosen:
            resp = _base_resp(
                tier="1",
                intent="use_agent",
                reply="No encontré ese agente en tu cuenta. Probá «qué agentes tengo».",
                phone=phone,
                trace_id=trace_id,
                account_id=account_id,
                account_slug=account_slug,
                ok=False,
            )
        else:
            if social_mod.is_social_agent(chosen) and not chosen.get("enabled", True):
                resp = _base_resp(
                    tier="1",
                    intent="use_agent",
                    reply=(
                        f"El agente de redes `{chosen.get('slug')}` está pausado. "
                        "Activá con: `activar redes`."
                    ),
                    phone=phone,
                    trace_id=trace_id,
                    account_id=account_id,
                    account_slug=account_slug,
                    ok=False,
                )
            else:
                sid = skill_agents.skill_id_from_agent(chosen)
                db.save_session(
                    phone,
                    context={
                        "active_agent_id": chosen["id"],
                        "active_agent_slug": chosen.get("slug"),
                        "active_agent_name": chosen.get("name"),
                        "active_agent_type": chosen.get("agent_type"),
                        "active_skill": sid,
                    },
                )
                await interlocutor_mod.update_from_turn(
                    phone,
                    raw_text,
                    account_id=account_id,
                    active_skill=sid,
                    last_intent="use_agent",
                )
                note = ""
                if social_mod.is_social_agent(chosen):
                    note = (
                        f"\nVinculado a la cuenta Simple ({country.label}). "
                        "Publicaciones requieren `CONFIRMAR REDES TOKEN`."
                    )
                elif sid:
                    note = (
                        f"\nSkill `{sid}` activa — país {country.label} ({country.country_code})."
                    )
                resp = _base_resp(
                    tier="1",
                    intent="use_agent",
                    reply=(
                        f"Agente activo: {chosen.get('name') or chosen.get('slug')} "
                        f"(`{chosen.get('slug')}`).{note}"
                    ),
                    phone=phone,
                    trace_id=trace_id,
                    account_id=account_id,
                    account_slug=account_slug,
                )
        _audit(resp, bot.name, phone, started)
        return resp

    # Cancel scheduled
    cm = CANCEL_RE.match(raw_text)
    if cm:
        ok = db.cancel_scheduled(phone, cm.group(1))
        resp = _base_resp(
            tier="1",
            intent="cancel_schedule",
            reply=("Aviso cancelado." if ok else "No encontré ese aviso pendiente."),
            phone=phone,
            trace_id=trace_id,
            account_id=account_id,
            account_slug=account_slug,
            ok=ok,
        )
        _audit(resp, bot.name, phone, started)
        return resp

    # Schedule same-chat
    parsed = parse_schedule(raw_text) if channel != "dashboard" else None
    if parsed:
        run_at, body = parsed
        reply_jid = (req.reply_jid or ident_phone or phone).strip()
        instance = (
            ANDI_PHONE_INSTANCE
            if req.hub
            else (req.evolution_instance or bot.evolution_instance)
        ).strip()
        try:
            sched = db.schedule_message(
                phone=phone,
                account_id=account_id,
                evolution_instance=instance,
                reply_jid=reply_jid,
                body=body,
                run_at=run_at,
            )
            local = run_at.astimezone(__import__("zoneinfo").ZoneInfo("America/Argentina/Buenos_Aires"))
            reply = (
                f"Programado para {local.strftime('%Y-%m-%d %H:%M')} AR.\n"
                f"Texto: {body[:200]}\n"
                f"Cancelá con: CANCELAR AVISO {sched['id']}"
            )
            resp = _base_resp(
                tier="1",
                intent="schedule_message",
                reply=reply,
                phone=phone,
                trace_id=trace_id,
                account_id=account_id,
                account_slug=account_slug,
            )
        except Exception as e:  # noqa: BLE001
            resp = _base_resp(
                tier="1",
                intent="schedule_message",
                reply=f"No pude programar: {e}",
                phone=phone,
                trace_id=trace_id,
                account_id=account_id,
                account_slug=account_slug,
                ok=False,
                error=str(e)[:200],
            )
        _audit(resp, bot.name, phone, started)
        return resp

    # Confirm shortcut
    m = CONFIRM_RE.match(raw_text)
    if m:
        conf = await handle_confirm(
            ConfirmRequest(bot=bot.name, phone=phone, confirmation_token=m.group(1))
        )
        resp = _base_resp(
            tier="1",
            intent="confirm_write",
            reply=conf.reply_text,
            phone=phone,
            trace_id=trace_id,
            account_id=account_id,
            account_slug=account_slug,
            ok=conf.ok,
            facts=conf.facts_used,
            error=conf.error,
        )
        _audit(resp, bot.name, phone, started)
        return resp

    if req.force_hermes:
        resp = _escalate(
            bot, phone, account_id, account_slug, text, media, trace_id, "force_hermes", "unknown"
        )
        _audit(resp, bot.name, phone, started)
        return resp

    t1 = _tier1_match(text)
    if t1:
        if t1.intent in HERMES_INTENTS or t1.escalate_hermes:
            # Activate matching skill when escalating from keywords
            if t1.intent == "market_brief":
                db.save_session(phone, context={"active_skill": "market"})
            elif t1.intent == "legal_ref":
                db.save_session(phone, context={"active_skill": "legal"})
            elif t1.intent == "accounting_ref":
                db.save_session(phone, context={"active_skill": "accounting"})
            resp = _escalate(
                bot,
                phone,
                account_id,
                account_slug,
                text,
                media,
                trace_id,
                t1.intent,
                t1.intent,
            )
            _audit(resp, bot.name, phone, started)
            return resp
        resp = await _execute_intent(
            bot, account_id, account_slug, phone, req, text, t1, tier="1", trace_id=trace_id
        )
        _audit(resp, bot.name, phone, started)
        return resp

    extracted = await classify_text(text)
    if extracted.intent in HERMES_INTENTS or extracted.escalate_hermes:
        if extracted.intent == "market_brief":
            db.save_session(phone, context={"active_skill": "market"})
        resp = _escalate(
            bot, phone, account_id, account_slug, text, media, trace_id, extracted.intent, extracted.intent
        )
        _audit(resp, bot.name, phone, started)
        return resp

    if extracted.needs_clarify and extracted.clarify_question:
        resp = _base_resp(
            tier="2",
            intent=extracted.intent,
            reply=extracted.clarify_question,
            phone=phone,
            trace_id=trace_id,
            account_id=account_id,
            account_slug=account_slug,
        )
        _audit(resp, bot.name, phone, started)
        return resp

    if extracted.intent in {
        "product_lookup",
        "order_status",
        "help",
        "create_order",
        "confirm_write",
        "schedule_message",
        "customer_lookup",
        "payments_summary",
        "list_agents",
        "legal_ref",
        "accounting_ref",
    }:
        resp = await _execute_intent(
            bot,
            account_id,
            account_slug,
            phone,
            req,
            text,
            extracted,
            tier="2",
            trace_id=trace_id,
        )
        _audit(resp, bot.name, phone, started)
        return resp

    resp = _escalate(
        bot, phone, account_id, account_slug, text, media, trace_id, "unknown", "unknown"
    )
    _audit(resp, bot.name, phone, started)
    return resp


def _tier1_match(text: str) -> Optional[ExtractedIntent]:
    t = (text or "").strip()
    if not t:
        return ExtractedIntent(intent="help", confidence=1.0)
    low = t.lower()
    if re.fullmatch(r"(ayuda|help|menú|menu|\?)", low):
        return ExtractedIntent(intent="help", confidence=1.0)

    if re.search(r"\b(qu[eé]\s+agentes|listar\s+agentes|mis\s+agentes)\b", low):
        return ExtractedIntent(intent="list_agents", confidence=0.95)

    if re.search(
        r"\b(analista\s+de\s+mercado|brief\s+de\s+mercado|competencia|market\s+size|"
        r"tendencia\s+de\s+mercado|investigaci[oó]n\s+de\s+mercado)\b",
        low,
    ):
        return ExtractedIntent(
            intent="market_brief", query=t, escalate_hermes=True, confidence=0.9
        )

    # Legal / accounting refs — always country-scoped in executor
    if re.search(
        r"\b(legal|jur[ií]dic|normativa|ley|contrato|laboral|defensa del consumidor|"
        r"datos personales|codigo civil|c[oó]digo civil)\b",
        low,
    ) and not re.search(r"\b(pedido|sku|stock|precio)\b", low):
        return ExtractedIntent(intent="legal_ref", query=t, confidence=0.88)

    if re.search(
        r"\b(contab|impuesto|iva|monotributo|iibb|retenci[oó]n|percepcion|"
        r"percepción|ganancias|afip|arca|factura electr[oó]nica|cae|al[ií]cuota)\b",
        low,
    ) and not re.search(r"\b(pedido|sku|stock)\b", low):
        return ExtractedIntent(intent="accounting_ref", query=t, confidence=0.9)

    if re.search(r"\b(pagos?\s+pendientes|resumen\s+de\s+pagos|pending\s+payments)\b", low):
        return ExtractedIntent(intent="payments_summary", confidence=0.9)

    if re.search(r"\b(cliente|customer)\b", low) and re.search(
        r"\b(buscar|buscá|busca|quién|quien|dato)\b", low
    ):
        q = re.sub(r".*?\b(?:cliente|customer)\b\s*", "", t, count=1, flags=re.I).strip()
        return ExtractedIntent(intent="customer_lookup", query=q or t, confidence=0.85)

    if parse_schedule(t):
        return ExtractedIntent(intent="schedule_message", confidence=0.95)

    if re.search(r"\b(crear|cargá|carga|generar)\b.*\bpedido\b|\bpedido\b.*\b(crear|cargá|carga)\b", low):
        cust = None
        items = None
        m_cust = re.search(r"customer_id\s*[=:]?\s*([0-9a-fA-F-]{36})", t)
        if m_cust:
            cust = m_cust.group(1)
        m_items = re.search(r"items\s*[=:]?\s*(\[[\s\S]*\])", t, flags=re.I)
        if m_items:
            items = m_items.group(1).strip()
        return ExtractedIntent(
            intent="create_order",
            customer_id=cust,
            items_json=items,
            needs_clarify=not (cust and items),
            confidence=0.93,
        )

    skus = extract_sku_candidates(t)
    if skus and re.search(r"\b(precio|stock|sku|cuánto|cuanto|sale|hay|tienen)\b", low):
        return ExtractedIntent(intent="product_lookup", sku=skus[0], query=skus[0], confidence=0.95)

    m = re.search(r"\b(?:precio|stock)\s+(?:de|del|de la)\s+(.+)$", t, flags=re.I)
    if m:
        q = m.group(1).strip(" ?.!")
        sku = extract_sku_candidates(q)
        return ExtractedIntent(
            intent="product_lookup",
            sku=sku[0] if sku else None,
            query=q,
            confidence=0.9,
        )

    order_no = extract_order_number(t)
    if (
        order_no
        and re.search(r"\b(pedido|orden|order|estado)\b", low)
        and not re.search(r"\b(crear|cargá|carga|generar)\b", low)
        and order_no.lower() not in {"customer", "customer_id", "items", "pedido"}
    ):
        return ExtractedIntent(intent="order_status", order_number=order_no, confidence=0.92)

    m2 = re.match(r"^\s*sku[:\s]+([A-Za-z0-9._-]{2,32})\s*$", t, flags=re.I)
    if m2:
        return ExtractedIntent(intent="product_lookup", sku=m2.group(1), query=m2.group(1), confidence=0.95)

    return None


async def _execute_intent(
    bot: BotConfig,
    account_id: str,
    account_slug: Optional[str],
    phone: str,
    req: TurnRequest,
    text: str,
    intent: ExtractedIntent,
    *,
    tier: str,
    trace_id: str,
) -> TurnResponse:
    erp = ErpFacade(account_id)
    sess = db.get_session(phone) or {}
    ctx = dict(sess.get("context_json") or {})
    active_agent_name = ctx.get("active_agent_name") or ctx.get("active_agent_slug")

    country = resolve_account_country(account_id)

    if intent.intent == "help":
        return _base_resp(
            tier=tier,
            intent="help",
            reply=composer.help_text(
                bot.name,
                account_slug=account_slug,
                active_agent=active_agent_name,
                user_type=ctx.get("user_type"),
                display_name=ctx.get("display_name"),
                country_label=country.label,
                country_code=country.country_code,
            ),
            phone=phone,
            trace_id=trace_id,
            account_id=account_id,
            account_slug=account_slug,
            user_type=ctx.get("user_type"),
            person_id=ctx.get("person_id"),
            display_name=ctx.get("display_name"),
        )

    if intent.intent == "list_agents":
        social_mod.ensure_social_agent(account_id, account_slug=account_slug)
        skill_agents.ensure_skill_agents(account_id, account_slug=account_slug)
        ags = agents_mod.list_agents(account_id)
        return _base_resp(
            tier=tier,
            intent="list_agents",
            reply=agents_mod.format_agents(ags, active_id=ctx.get("active_agent_id")),
            phone=phone,
            trace_id=trace_id,
            account_id=account_id,
            account_slug=account_slug,
        )

    if intent.intent in {"legal_ref", "accounting_ref"}:
        domain = "legal" if intent.intent == "legal_ref" else "accounting"
        skill_id = "legal" if domain == "legal" else "accounting"
        db.save_session(phone, context={"active_skill": skill_id})
        query = (intent.query or text).strip() or domain
        entries = refs.lookup_refs(country.country_code, domain, query)
        reply = refs.format_refs(
            entries,
            country_code=country.country_code,
            country_label=country.label,
            domain=domain,
            query=query,
        )
        pack = skill_loader.load_skill(skill_id)
        if pack and pack.description:
            reply = f"[{pack.name} · {country.label}]\n" + reply
        return _base_resp(
            tier=tier,
            intent=intent.intent,
            reply=reply,
            phone=phone,
            trace_id=trace_id,
            account_id=account_id,
            account_slug=account_slug,
            facts=refs.refs_as_facts(
                entries, country_code=country.country_code, domain=domain
            ),
        )

    if intent.intent == "customer_lookup":
        query = (intent.query or text).strip()
        if not query:
            return _base_resp(
                tier=tier,
                intent="customer_lookup",
                reply="Pasame el nombre o dato del cliente a buscar.",
                phone=phone,
                trace_id=trace_id,
                account_id=account_id,
                account_slug=account_slug,
            )
        try:
            facts = await erp.search_customers(query)
        except McpError as e:
            return _base_resp(
                tier=tier,
                intent="customer_lookup",
                reply=composer.erp_error(str(e)),
                phone=phone,
                trace_id=trace_id,
                account_id=account_id,
                account_slug=account_slug,
                ok=False,
                error=str(e)[:200],
            )
        return _base_resp(
            tier=tier,
            intent="customer_lookup",
            reply=composer.format_customers(facts, query=query),
            phone=phone,
            trace_id=trace_id,
            account_id=account_id,
            account_slug=account_slug,
            facts=facts,
        )

    if intent.intent == "payments_summary":
        try:
            fact = await erp.pending_payments_summary()
        except McpError as e:
            return _base_resp(
                tier=tier,
                intent="payments_summary",
                reply=composer.erp_error(str(e)),
                phone=phone,
                trace_id=trace_id,
                account_id=account_id,
                account_slug=account_slug,
                ok=False,
                error=str(e)[:200],
            )
        return _base_resp(
            tier=tier,
            intent="payments_summary",
            reply=composer.format_payments_summary(fact),
            phone=phone,
            trace_id=trace_id,
            account_id=account_id,
            account_slug=account_slug,
            facts=[fact],
        )

    if intent.intent == "schedule_message":
        parsed = parse_schedule(text)
        if not parsed:
            return _base_resp(
                tier=tier,
                intent="schedule_message",
                reply="Formato: «avisame en 5 minutos: texto» o «avisame a las 18:00: texto».",
                phone=phone,
                trace_id=trace_id,
                account_id=account_id,
                account_slug=account_slug,
            )
        run_at, body = parsed
        try:
            sched = db.schedule_message(
                phone=phone,
                account_id=account_id,
                evolution_instance=(req.evolution_instance or bot.evolution_instance),
                reply_jid=(req.reply_jid or phone),
                body=body,
                run_at=run_at,
            )
            local = run_at.astimezone(__import__("zoneinfo").ZoneInfo("America/Argentina/Buenos_Aires"))
            return _base_resp(
                tier=tier,
                intent="schedule_message",
                reply=(
                    f"Programado para {local.strftime('%Y-%m-%d %H:%M')} AR.\n"
                    f"Cancelá con: CANCELAR AVISO {sched['id']}"
                ),
                phone=phone,
                trace_id=trace_id,
                account_id=account_id,
                account_slug=account_slug,
            )
        except Exception as e:  # noqa: BLE001
            return _base_resp(
                tier=tier,
                intent="schedule_message",
                reply=f"No pude programar: {e}",
                phone=phone,
                trace_id=trace_id,
                account_id=account_id,
                account_slug=account_slug,
                ok=False,
                error=str(e)[:200],
            )

    if intent.intent == "product_lookup":
        query = (intent.sku or intent.query or text).strip()
        if not query:
            return _base_resp(
                tier=tier,
                intent="product_lookup",
                reply="Pasame el SKU o nombre del producto para consultarlo en el ERP.",
                phone=phone,
                trace_id=trace_id,
                account_id=account_id,
                account_slug=account_slug,
            )
        try:
            facts = await (erp.lookup_sku(intent.sku) if intent.sku else erp.search_products(query))
        except McpError as e:
            return _base_resp(
                tier=tier,
                intent="product_lookup",
                reply=composer.erp_error(str(e)),
                phone=phone,
                trace_id=trace_id,
                account_id=account_id,
                account_slug=account_slug,
                ok=False,
                error=str(e)[:200],
            )
        return _base_resp(
            tier=tier,
            intent="product_lookup",
            reply=composer.format_products(facts, query=query),
            phone=phone,
            trace_id=trace_id,
            account_id=account_id,
            account_slug=account_slug,
            facts=facts,
        )

    if intent.intent == "order_status":
        order_number = intent.order_number or extract_order_number(text)
        order_id = intent.order_id
        if not order_number and not order_id:
            return _base_resp(
                tier=tier,
                intent="order_status",
                reply="Pasame el número de pedido (ej: pedido 12345).",
                phone=phone,
                trace_id=trace_id,
                account_id=account_id,
                account_slug=account_slug,
            )
        try:
            if order_id:
                fact = await erp.get_order(order_id)
                facts = [fact] if fact else []
            else:
                facts = await erp.search_orders(order_number=order_number)
        except McpError as e:
            return _base_resp(
                tier=tier,
                intent="order_status",
                reply=composer.erp_error(str(e)),
                phone=phone,
                trace_id=trace_id,
                account_id=account_id,
                account_slug=account_slug,
                ok=False,
                error=str(e)[:200],
            )
        return _base_resp(
            tier=tier,
            intent="order_status",
            reply=composer.format_orders(facts, query=order_number or order_id or ""),
            phone=phone,
            trace_id=trace_id,
            account_id=account_id,
            account_slug=account_slug,
            facts=facts,
        )

    if intent.intent == "create_order":
        customer_id = (intent.customer_id or "").strip()
        items_json = (intent.items_json or "").strip()
        if not customer_id:
            m_cust = re.search(r"customer_id\s*[=:]?\s*([0-9a-fA-F-]{36})", text)
            if m_cust:
                customer_id = m_cust.group(1)
        if not items_json:
            m_items = re.search(r"items\s*[=:]?\s*(\[[\s\S]*\])", text, flags=re.I)
            if m_items:
                items_json = m_items.group(1).strip()
        if not customer_id or not items_json:
            return _base_resp(
                tier=tier,
                intent="create_order",
                reply=(
                    "Para crear un pedido necesito:\n"
                    "1) customer_id (UUID del cliente en ERP)\n"
                    "2) items JSON: "
                    '[{"product_id":"UUID","quantity":1,"unit_price":10}]\n'
                    "Con eso armo la confirmación CONFIRMAR PEDIDO."
                ),
                phone=phone,
                trace_id=trace_id,
                account_id=account_id,
                account_slug=account_slug,
            )
        try:
            parsed = json.loads(items_json)
            if not isinstance(parsed, list) or not parsed:
                raise ValueError("items vacío")
        except Exception:  # noqa: BLE001
            return _base_resp(
                tier=tier,
                intent="create_order",
                reply="items_json inválido. Mandame un JSON array de ítems con product_id y quantity.",
                phone=phone,
                trace_id=trace_id,
                account_id=account_id,
                account_slug=account_slug,
            )
        summary = f"Crear pedido cliente `{customer_id}` con {len(parsed)} ítem(s) en {account_slug or account_id}."
        entry = STORE.create(
            bot=bot.name,
            phone=phone,
            action="create_sales_order",
            summary=summary,
            payload={
                "account_id": account_id,
                "customer_id": customer_id,
                "items_json": items_json,
                "currency": "USD",
            },
        )
        pending = PendingWrite(
            action=entry.action,
            confirmation_token=entry.token,
            summary=entry.summary,
            payload=entry.payload,
        )
        return _base_resp(
            tier=tier,
            intent="create_order",
            reply=composer.pending_confirm_text(summary, entry.token),
            phone=phone,
            trace_id=trace_id,
            account_id=account_id,
            account_slug=account_slug,
            pending=pending,
        )

    return _escalate(
        bot, phone, account_id, account_slug, text, req.media_text or "", trace_id, intent.intent, intent.intent
    )


async def handle_confirm(req: ConfirmRequest) -> ConfirmResponse:
    trace_id = uuid.uuid4().hex[:16]
    bot = get_bot(req.bot)
    phone = db.normalize_phone(req.phone)
    entry = STORE.pop(bot=bot.name, phone=phone, token=req.confirmation_token)
    if not entry:
        return ConfirmResponse(
            ok=False,
            reply_text="No hay una operación pendiente con ese código (o expiró). Pedí de nuevo la creación.",
            trace_id=trace_id,
            error="pending_not_found",
        )

    sess = db.get_session(phone)
    sess_account = (sess or {}).get("selected_account_id")
    pending_account = entry.payload.get("account_id")
    if sess_account and pending_account and str(sess_account) != str(pending_account):
        return ConfirmResponse(
            ok=False,
            reply_text="La confirmación no coincide con la cuenta activa de esta sesión. Rehacé el pedido.",
            trace_id=trace_id,
            error="account_mismatch",
        )

    account_id = pending_account or sess_account or bot.account_id
    erp = ErpFacade(account_id)
    if entry.action == "create_sales_order":
        try:
            fact = await erp.create_sales_order(
                customer_id=entry.payload["customer_id"],
                items_json=entry.payload["items_json"],
                currency=entry.payload.get("currency") or "USD",
                notes=entry.payload.get("notes"),
            )
        except McpError as e:
            return ConfirmResponse(
                ok=False,
                reply_text=composer.erp_error(str(e)),
                trace_id=trace_id,
                error=str(e)[:200],
            )
        num = fact.order_number or fact.order_id or "OK"
        st = fact.status or "creado"
        return ConfirmResponse(
            ok=True,
            reply_text=f"Pedido confirmado en ERP: *{num}* (estado: {st}).",
            facts_used=[fact],
            trace_id=trace_id,
        )
    return ConfirmResponse(
        ok=False,
        reply_text=f"Acción pendiente no soportada: {entry.action}",
        trace_id=trace_id,
        error="unsupported_action",
    )


async def _handle_social(
    bot: BotConfig,
    phone: str,
    account_id: str,
    account_slug: Optional[str],
    action: str,
    payload: Optional[str],
    trace_id: str,
    country,
) -> TurnResponse:
    from . import content_gateway as cg

    ag = social_mod.ensure_social_agent(account_id, account_slug=account_slug)

    if action == "status" or action == "ensure":
        pending = db.count_social_drafts(account_id)
        if action == "ensure":
            db.save_session(
                phone,
                context={
                    "active_agent_id": ag["id"],
                    "active_agent_slug": ag.get("slug"),
                    "active_agent_name": ag.get("name"),
                    "active_agent_type": ag.get("agent_type"),
                },
            )
        reply = await social_mod.format_social_status(
            ag, country, pending, account_slug=account_slug
        )
        return _base_resp(
            tier="1",
            intent="social_status",
            reply=reply,
            phone=phone,
            trace_id=trace_id,
            account_id=account_id,
            account_slug=account_slug,
        )

    if action == "set_tenant":
        ag = social_mod.set_content_tenant(
            account_id, payload or "", account_slug=account_slug
        )
        return _base_resp(
            tier="1",
            intent="social_set_tenant",
            reply=(
                f"Tenant de contenido mapeado a `{payload}` para la cuenta Simple "
                f"`{account_slug}` (proyecto simpleCreadorContenido)."
            ),
            phone=phone,
            trace_id=trace_id,
            account_id=account_id,
            account_slug=account_slug,
        )

    if action == "crew":
        if not cg.configured():
            return _base_resp(
                tier="1",
                intent="social_crew",
                reply="Content Gateway no configurado. Revisá CONTENT_GATEWAY_BASE/KEY.",
                phone=phone,
                trace_id=trace_id,
                account_id=account_id,
                account_slug=account_slug,
                ok=False,
            )
        try:
            crew = await cg.list_crew()
            lines = ["Crew simpleAgency (simpleCreadorContenido):"]
            for c in crew:
                lines.append(
                    f"• {c.get('public_name') or c.get('alias')} — {c.get('role')}"
                )
            lines.append("Ej: `orquesta: armá calendario diciembre` / `creativa: 3 muestras`")
            reply = "\n".join(lines)
            ok = True
        except Exception as e:  # noqa: BLE001
            reply = f"No pude listar el crew: {e}"
            ok = False
        return _base_resp(
            tier="1",
            intent="social_crew",
            reply=reply,
            phone=phone,
            trace_id=trace_id,
            account_id=account_id,
            account_slug=account_slug,
            ok=ok,
        )

    if action == "brand_manual":
        notes = (payload or "").strip()
        msg = (
            "Armá o actualizá el Manual de Marca de este tenant. "
            "Usá Drive + brand.md + manifiesto. Escribí MANUAL-DE-MARCA.md "
            "(repo y copia en content/manual-de-marca/). "
            "Marcá NO CONFIRMADO lo que falte y dejá hasta 5 preguntas."
        )
        if notes:
            msg += f"\n\nNotas del cliente:\n{notes}"
        # Reuse crew_run path with agent `manual`
        action = "crew_run"
        payload = f"manual|{msg}"

    if action == "crew_run":
        if not ag.get("enabled", True):
            return _base_resp(
                tier="1",
                intent="social_crew_run",
                reply="Redes pausado. Primero `activar redes`.",
                phone=phone,
                trace_id=trace_id,
                account_id=account_id,
                account_slug=account_slug,
                ok=False,
            )
        if not cg.configured():
            return _base_resp(
                tier="1",
                intent="social_crew_run",
                reply="Content Gateway no configurado.",
                phone=phone,
                trace_id=trace_id,
                account_id=account_id,
                account_slug=account_slug,
                ok=False,
            )
        agent_name, _, message = (payload or "").partition("|")
        tenant = cg.resolve_content_tenant(
            account_slug, agent_config=ag.get("config") or {}
        )
        if not tenant:
            return _base_resp(
                tier="1",
                intent="social_crew_run",
                reply=(
                    "Esta cuenta Simple no tiene tenant de contenido. "
                    "Ej: `tenant redes LACHACRA` (cuenta lachacrahotelspa ya mapea sola)."
                ),
                phone=phone,
                trace_id=trace_id,
                account_id=account_id,
                account_slug=account_slug,
                ok=False,
            )
        try:
            job = await cg.run_agent(
                agent_name, tenant_id=tenant, message=message, async_mode=True
            )
            reply = (
                f"Job encolado en simpleCreadorContenido.\n"
                f"• Agente: {job.get('agent') or agent_name}\n"
                f"• Tenant: {job.get('tenant_id') or tenant}\n"
                f"• Job: `{job.get('job_id')}`\n"
                f"• Drive: {job.get('drive_path')}\n"
                f"Consultá con: `job redes {job.get('job_id')}`"
            )
            db.save_session(
                phone,
                context={"last_content_job_id": job.get("job_id"), "content_tenant_id": tenant},
            )
            return _base_resp(
                tier="1",
                intent="social_crew_run",
                reply=reply,
                phone=phone,
                trace_id=trace_id,
                account_id=account_id,
                account_slug=account_slug,
            )
        except Exception as e:  # noqa: BLE001
            return _base_resp(
                tier="1",
                intent="social_crew_run",
                reply=f"Falló el Content Gateway: {e}",
                phone=phone,
                trace_id=trace_id,
                account_id=account_id,
                account_slug=account_slug,
                ok=False,
                error=str(e)[:200],
            )

    if action == "job":
        if not cg.configured():
            return _base_resp(
                tier="1",
                intent="social_job",
                reply="Content Gateway no configurado.",
                phone=phone,
                trace_id=trace_id,
                account_id=account_id,
                account_slug=account_slug,
                ok=False,
            )
        try:
            job = await cg.get_job(payload or "")
            if not job:
                return _base_resp(
                    tier="1",
                    intent="social_job",
                    reply="Job no encontrado.",
                    phone=phone,
                    trace_id=trace_id,
                    account_id=account_id,
                    account_slug=account_slug,
                    ok=False,
                )
            result = job.get("result") or job.get("output") or job.get("error") or ""
            if isinstance(result, dict):
                result = json.dumps(result, ensure_ascii=False)[:800]
            reply = (
                f"Job `{job.get('id') or payload}` — status: {job.get('status')}\n"
                f"Agente: {job.get('agent_name') or job.get('agent')}\n"
                f"Tenant: {job.get('tenant_id')}\n"
                f"{str(result)[:900]}"
            )
            return _base_resp(
                tier="1",
                intent="social_job",
                reply=reply,
                phone=phone,
                trace_id=trace_id,
                account_id=account_id,
                account_slug=account_slug,
            )
        except Exception as e:  # noqa: BLE001
            return _base_resp(
                tier="1",
                intent="social_job",
                reply=f"No pude leer el job: {e}",
                phone=phone,
                trace_id=trace_id,
                account_id=account_id,
                account_slug=account_slug,
                ok=False,
            )

    if action == "pause":
        ag = social_mod.set_social_enabled(account_id, False) or ag
        return _base_resp(
            tier="1",
            intent="social_pause",
            reply=f"Agente de redes pausado (`{ag.get('slug')}`). No publicará hasta `activar redes`.",
            phone=phone,
            trace_id=trace_id,
            account_id=account_id,
            account_slug=account_slug,
        )

    if action == "resume":
        ag = social_mod.set_social_enabled(account_id, True) or ag
        db.save_session(
            phone,
            context={
                "active_agent_id": ag["id"],
                "active_agent_slug": ag.get("slug"),
                "active_agent_name": ag.get("name"),
                "active_agent_type": ag.get("agent_type"),
            },
        )
        return _base_resp(
            tier="1",
            intent="social_resume",
            reply=(
                f"Agente de redes activo (`{ag.get('slug')}`) vinculado a Simple "
                f"`{account_slug}` + simpleCreadorContenido / {country.label}."
            ),
            phone=phone,
            trace_id=trace_id,
            account_id=account_id,
            account_slug=account_slug,
        )

    if action == "list_drafts":
        drafts = db.list_social_drafts(account_id)
        if not drafts:
            reply = "No hay borradores de redes pendientes."
        else:
            lines = ["Borradores de redes pendientes:"]
            for d in drafts:
                lines.append(f"• `{d['id']}` — {(d.get('body') or '')[:120]}")
            lines.append("Aprobar: CONFIRMAR REDES TOKEN / Rechazar: RECHAZAR REDES TOKEN")
            reply = "\n".join(lines)
        return _base_resp(
            tier="1",
            intent="social_list_drafts",
            reply=reply,
            phone=phone,
            trace_id=trace_id,
            account_id=account_id,
            account_slug=account_slug,
        )

    if action == "draft":
        body = (payload or "").strip()
        if not body:
            return _base_resp(
                tier="1",
                intent="social_draft",
                reply="Mandá: `borrador redes: texto del post`",
                phone=phone,
                trace_id=trace_id,
                account_id=account_id,
                account_slug=account_slug,
                ok=False,
            )
        if not ag.get("enabled", True):
            return _base_resp(
                tier="1",
                intent="social_draft",
                reply="Redes está pausado. Primero `activar redes`.",
                phone=phone,
                trace_id=trace_id,
                account_id=account_id,
                account_slug=account_slug,
                ok=False,
            )
        try:
            draft = db.create_social_draft(
                phone=phone,
                account_id=account_id,
                agent_id=ag.get("id"),
                body=body,
                country_code=country.country_code,
            )
        except Exception as e:  # noqa: BLE001
            return _base_resp(
                tier="1",
                intent="social_draft",
                reply=f"No pude guardar el borrador: {e}",
                phone=phone,
                trace_id=trace_id,
                account_id=account_id,
                account_slug=account_slug,
                ok=False,
                error=str(e)[:200],
            )
        return _base_resp(
            tier="1",
            intent="social_draft",
            reply=(
                f"Borrador redes ({country.label}) guardado.\n"
                f"{body[:500]}\n\n"
                f"Para aprobar: CONFIRMAR REDES {draft['id']}\n"
                f"Para rechazar: RECHAZAR REDES {draft['id']}"
            ),
            phone=phone,
            trace_id=trace_id,
            account_id=account_id,
            account_slug=account_slug,
            pending=PendingWrite(
                action="social_publish",
                confirmation_token=draft["id"],
                summary=body[:200],
                payload={"draft_id": draft["id"], "account_id": account_id},
            ),
        )

    if action in {"confirm", "reject"}:
        token = (payload or "").upper()
        decided = db.decide_social_draft(
            token, account_id=account_id, phone=phone, approve=(action == "confirm")
        )
        if not decided:
            return _base_resp(
                tier="1",
                intent="social_confirm",
                reply="No encontré ese borrador pendiente de redes.",
                phone=phone,
                trace_id=trace_id,
                account_id=account_id,
                account_slug=account_slug,
                ok=False,
            )
        if action == "confirm":
            reply = (
                f"Borrador `{decided['id']}` APROBADO para la cuenta Simple "
                f"({country.label}). Quedó listo para el flujo de contenido "
                f"(simpleCreadorContenido).\nTexto: {(decided.get('body') or '')[:300]}"
            )
        else:
            reply = f"Borrador `{decided['id']}` rechazado."
        return _base_resp(
            tier="1",
            intent="social_confirm",
            reply=reply,
            phone=phone,
            trace_id=trace_id,
            account_id=account_id,
            account_slug=account_slug,
        )

    return _base_resp(
        tier="1",
        intent="social_unknown",
        reply="Comando de redes no reconocido. Probá `estado redes`.",
        phone=phone,
        trace_id=trace_id,
        account_id=account_id,
        account_slug=account_slug,
        ok=False,
    )


def _escalate(
    bot: BotConfig,
    phone: str,
    account_id: str,
    account_slug: Optional[str],
    text: str,
    media: str,
    trace_id: str,
    reason: str,
    intent: str,
) -> TurnResponse:
    sess = db.get_session(phone) or {}
    ctx = dict(sess.get("context_json") or {})
    agent_name = ctx.get("active_agent_name") or ctx.get("active_agent_slug")
    agent_system = None
    agent_type = ctx.get("active_agent_type")
    agent_id = ctx.get("active_agent_id")
    skill_id = ctx.get("active_skill")
    if intent == "market_brief":
        skill_id = "market"
    elif intent == "legal_ref":
        skill_id = skill_id or "legal"
    elif intent == "accounting_ref":
        skill_id = skill_id or "accounting"
    if agent_id:
        ag = agents_mod.get_agent(account_id, agent_id=str(agent_id))
        if ag:
            agent_name = ag.get("name") or ag.get("slug")
            agent_type = ag.get("agent_type")
            agent_system = (ag.get("system_message") or "").strip() or None
            skill_id = skill_id or skill_agents.skill_id_from_agent(ag)
            if social_mod.is_social_agent(ag) and not ag.get("enabled", True):
                return _base_resp(
                    tier="1",
                    intent="social_paused",
                    reply="El agente de redes está pausado. Usá `activar redes` o consultame sin ese agente.",
                    phone=phone,
                    trace_id=trace_id,
                    account_id=account_id,
                    account_slug=account_slug,
                    ok=False,
                )
    profile = db.get_interlocutor(phone) or ctx.get("interlocutor")
    prompt = _hermes_prompt(
        bot,
        account_id=account_id,
        account_slug=account_slug,
        text=text,
        media=media,
        reason=reason,
        agent_name=agent_name,
        agent_system=agent_system,
        agent_type=agent_type,
        skill_id=skill_id,
        interlocutor_profile=profile if isinstance(profile, dict) else None,
        session_phone=phone,
    )
    return _base_resp(
        tier="3",
        intent=intent,
        reply="",
        phone=phone,
        trace_id=trace_id,
        account_id=account_id,
        account_slug=account_slug,
        escalated=True,
        hermes_prompt=prompt,
    )


def _audit(resp: TurnResponse, bot: str, phone: str, started: float) -> None:
    actor = _HUB_ACTOR.get()
    if actor and _HUB_GROUP.get() and resp.reply_text and not resp.silent and not _MESA_MODE.get():
        resp.reply_text = prefix_reply(resp.reply_text, actor=actor, is_group=True)
    if actor and not resp.active_agent:
        resp.active_agent = actor.display
    try:
        AUDIT.write(
            trace_id=resp.trace_id,
            bot=bot,
            phone=phone,
            intent=resp.intent,
            tier=resp.tier,
            escalated=resp.escalated_to_hermes,
            facts=resp.facts_used,
            reply_text=resp.reply_text,
            error=resp.error,
            latency_ms=int((time.time() - started) * 1000),
        )
    except Exception as e:  # noqa: BLE001
        logger.warning("audit failed: %s", e)
