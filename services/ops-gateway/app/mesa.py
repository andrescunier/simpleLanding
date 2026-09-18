"""Group-as-person roundtable: independent signed voices sharing one fact base."""
from __future__ import annotations

import base64
import json
import logging
import os
import re
from typing import Any, Optional

import httpx

from . import db
from .hub import ROSTER, HubActor, actor_brief, prefix_reply, resolve_actor, voice_mandate
from .models import Fact, MesaReply, TurnRequest, TurnResponse

logger = logging.getLogger("ops_gateway.mesa")

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "").strip()
OPENAI_BASE_URL = os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1").rstrip("/")
CLASSIFY_MODEL = os.getenv("CLASSIFY_MODEL", "gpt-4o-mini")
TTS_MODEL = os.getenv("MESA_TTS_MODEL", "tts-1")
TTS_VOICE = os.getenv("MESA_TTS_VOICE", "alloy")
MAX_VOICES = 20
MAX_LINES = 6
# Sin destinatario, cuántas voces como máximo opinan en un turno (ordenado, no un coro).
MAX_TURN_VOICES = max(1, int(os.getenv("MESA_MAX_TURN_VOICES", "4") or 4))
# Cuando le hablan a un actor puntual, esa voz puede extenderse un poco más.
MAX_LINES_SOLO = 10

_SKIP_INTENTS = {
    "group_silence",
    "select_account",
    "lead_sales",
    "cancel_schedule",
}


def should_mesa(req: TurnRequest, resp: TurnResponse) -> bool:
    if resp.silent or not resp.ok:
        return False
    if (resp.intent or "") in _SKIP_INTENTS:
        return False
    if not req.hub:
        return False
    channel = (req.channel or "whatsapp").strip().lower()
    if channel == "dashboard":
        return True
    return bool(req.is_group)


def _facts_blob(facts: list[Fact]) -> str:
    if not facts:
        return "(sin hechos ERP en este turno)"
    lines = []
    for f in facts[:12]:
        bits = [f.kind]
        if f.sku:
            bits.append(f"sku={f.sku}")
        if f.name:
            bits.append(str(f.name)[:80])
        if f.price is not None:
            bits.append(f"precio={f.price}")
        if f.stock is not None:
            bits.append(f"stock={f.stock}")
        if f.order_number:
            bits.append(f"pedido={f.order_number}")
        if f.status:
            bits.append(f"estado={f.status}")
        lines.append(" · ".join(bits))
    return "\n".join(lines)


def parse_voices_json(raw: str) -> list[dict[str, Any]]:
    data = json.loads(raw or "{}")
    voices = data.get("voices") if isinstance(data, dict) else data
    if not isinstance(voices, list):
        return []
    out = []
    for item in voices:
        if not isinstance(item, dict):
            continue
        aid = str(item.get("id") or item.get("actor_id") or "").strip().lower()
        text = str(item.get("text") or "").strip()
        skip = bool(item.get("skip"))
        media = str(item.get("media") or "none").strip().lower()
        if media not in ("none", "audio", "image"):
            media = "none"
        out.append({"id": aid, "text": text, "skip": skip, "media": media})
    return out


def _clip(text: str, max_lines: int = MAX_LINES) -> str:
    lines = [ln.rstrip() for ln in (text or "").splitlines() if ln.strip()]
    return "\n".join(lines[:max_lines]).strip()


def _thread_blob(session_phone: str, *, limit: int = 12) -> str:
    rows = db.get_mesa_thread(session_phone)[-limit:]
    if not rows:
        return "(sin hilo previo)"
    lines = []
    for row in rows:
        if not isinstance(row, dict):
            continue
        who = row.get("agent") or row.get("role") or "?"
        text = str(row.get("text") or "").strip().replace("\n", " ")[:220]
        if text:
            lines.append(f"{who}: {text}")
    return "\n".join(lines) or "(sin hilo previo)"


async def _llm_voices(
    *,
    user_text: str,
    speaker: str,
    account_slug: Optional[str],
    facts: list[Fact],
    primary: str,
    mentioned: Optional[str],
    session_phone: str = "",
) -> list[dict[str, Any]]:
    if not OPENAI_API_KEY:
        return []
    solo = resolve_actor(mentioned) if mentioned else None
    voices_pool = [solo] if solo else list(ROSTER[:MAX_VOICES])
    roster_lines = []
    for a in voices_pool:
        hat = "runtime propio" if not a.in_route else "mismo cerebro ops, otro sombrero"
        brief = actor_brief(a.id, limit=420 if not solo else 900)
        extra = f" | notas: {brief.replace(chr(10), ' ')}" if brief else ""
        roster_lines.append(
            f"- {a.id} ({a.display}): {voice_mandate(a.id) or hat} [{hat}]{extra}"
        )
    if solo:
        system = (
            "Mesa de agentes Simple en un grupo WhatsApp. El GRUPO es una sola persona "
            f"(una cuenta, una ficha). Le hablaron directamente a {solo.display}: responde "
            f"ÚNICAMENTE la voz '{solo.id}', en primera persona, completa y concreta, "
            f"de 2 a {MAX_LINES_SOLO} lineas. Ninguna otra voz opina en este turno. "
            "No inventes precios, stock ni IDs ERP; usá los hechos ERP y la respuesta ops base. "
            "media: none salvo que un audio corto o una imagen aporte de verdad. "
            "Respondé SOLO JSON: {\"voices\":[{\"id\":\"" + solo.id + "\",\"text\":\"...\",\"skip\":false,\"media\":\"none\"}]}"
        )
    else:
        system = (
            "Mesa de agentes Simple en un grupo WhatsApp. El GRUPO es una sola persona "
            "(una cuenta, una ficha). Cada voz opina en 2 a 6 lineas, independiente, "
            "sin copiar a las demas. No inventes precios, stock ni IDs ERP. "
            "Frederick=método/estándar. Eli=una restricción. Maslow=necesidades. "
            "Norma=cumplimiento del país. Vera=fuente del dato. Ciro=cierre comercial. "
            "Nidia=cliente habitual. Brainiac=decisión de negocio. "
            f"Conversación ordenada: opinan como máximo {MAX_TURN_VOICES} voces por turno, "
            "las que realmente aportan algo distinto al tema; el resto skip=true. "
            "Augusto responde siempre que haya un dato operativo o una decisión que tomar. "
            "media: none salvo que un audio corto o una imagen aporte de verdad "
            "(Sofía pieza visual; Augusto criterio hablado). Max una media audio y una image en todo el turno. "
            "Respondé SOLO JSON: {\"voices\":[{\"id\":\"augusto\",\"text\":\"...\",\"skip\":false,\"media\":\"none\"}]}"
        )
    user = (
        f"Cuenta: {account_slug or 's/d'}\n"
        f"Habla ahora: {speaker or 'alguien'}\n"
        f"Destinatario: {solo.display if solo else 'la mesa (nadie en particular)'}\n"
        f"Hilo reciente del grupo (misma persona colectiva):\n{_thread_blob(session_phone)}\n\n"
        f"Mensaje:\n{user_text[:2500]}\n\n"
        f"Hechos ERP:\n{_facts_blob(facts)}\n\n"
        f"Respuesta ops base (no la copies):\n{(primary or '')[:1500]}\n\n"
        f"Voces:\n" + "\n".join(roster_lines)
    )
    body = {
        "model": CLASSIFY_MODEL,
        "temperature": 0.5,
        "response_format": {"type": "json_object"},
        "messages": [
            {"role": "system", "content": system},
            {"role": "user", "content": user},
        ],
    }
    try:
        async with httpx.AsyncClient(timeout=45) as client:
            resp = await client.post(
                f"{OPENAI_BASE_URL}/chat/completions",
                headers={
                    "Authorization": f"Bearer {OPENAI_API_KEY}",
                    "Content-Type": "application/json",
                },
                json=body,
            )
        if resp.status_code >= 400:
            logger.warning("mesa LLM HTTP %s: %s", resp.status_code, resp.text[:200])
            return []
        content = (
            (((resp.json().get("choices") or [{}])[0].get("message") or {}).get("content"))
            or "{}"
        )
        return parse_voices_json(content)
    except Exception as e:  # noqa: BLE001
        logger.warning("mesa LLM failed: %s", e)
        return []


def _fallback_voices(primary: str, mentioned: Optional[str]) -> list[dict[str, Any]]:
    if mentioned:
        return [{"id": mentioned, "text": _clip(primary, MAX_LINES_SOLO), "skip": False, "media": "none"}]
    focus = "augusto"
    out = []
    for a in ROSTER:
        if a.id == focus or a.id == "augusto":
            out.append({"id": a.id, "text": _clip(primary) if a.id == "augusto" else _clip(primary)[:280], "skip": False, "media": "none"})
        elif a.id == "sofia":
            out.append({"id": a.id, "text": "Desde redes: si hay que publicar, primero un borrador y CONFIRMAR REDES.", "skip": False, "media": "none"})
        else:
            out.append({"id": a.id, "text": "", "skip": True, "media": "none"})
    return out


async def _tts_mp3_b64(text: str) -> Optional[str]:
    if not OPENAI_API_KEY or not (text or "").strip():
        return None
    try:
        async with httpx.AsyncClient(timeout=40) as client:
            resp = await client.post(
                f"{OPENAI_BASE_URL}/audio/speech",
                headers={
                    "Authorization": f"Bearer {OPENAI_API_KEY}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": TTS_MODEL,
                    "voice": TTS_VOICE,
                    "input": text[:800],
                    "response_format": "mp3",
                },
            )
        if resp.status_code >= 400:
            logger.warning("tts HTTP %s: %s", resp.status_code, resp.text[:160])
            return None
        return base64.b64encode(resp.content).decode("ascii")
    except Exception as e:  # noqa: BLE001
        logger.warning("tts failed: %s", e)
        return None


async def _image_png_b64(prompt: str) -> Optional[str]:
    if not OPENAI_API_KEY or not (prompt or "").strip():
        return None
    try:
        async with httpx.AsyncClient(timeout=90) as client:
            resp = await client.post(
                f"{OPENAI_BASE_URL}/images/generations",
                headers={
                    "Authorization": f"Bearer {OPENAI_API_KEY}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": os.getenv("MESA_IMAGE_MODEL", "gpt-image-1"),
                    "prompt": prompt[:800],
                    "size": "1024x1024",
                    "n": 1,
                },
            )
        if resp.status_code >= 400:
            logger.warning("image HTTP %s: %s", resp.status_code, resp.text[:200])
            return None
        b64 = (((resp.json().get("data") or [{}])[0]).get("b64_json"))
        if b64:
            return str(b64)
        url = ((resp.json().get("data") or [{}])[0]).get("url")
        if not url:
            return None
        async with httpx.AsyncClient(timeout=40) as client:
            img = await client.get(url)
        if img.status_code >= 400:
            return None
        return base64.b64encode(img.content).decode("ascii")
    except Exception as e:  # noqa: BLE001
        logger.warning("image gen failed: %s", e)
        return None


async def expand(
    req: TurnRequest,
    resp: TurnResponse,
    *,
    session_phone: str,
    speaker: str,
    mentioned: Optional[HubActor],
) -> TurnResponse:
    raw_voices = await _llm_voices(
        user_text="\n".join(p for p in ((req.media_text or "").strip(), (req.text or "").strip()) if p),
        speaker=speaker,
        account_slug=resp.selected_account_slug,
        facts=resp.facts_used or [],
        primary=resp.reply_text or "",
        mentioned=mentioned.id if mentioned else None,
        session_phone=session_phone,
    )
    if not raw_voices:
        raw_voices = _fallback_voices(resp.reply_text or "", mentioned.id if mentioned else None)

    by_id = {v["id"]: v for v in raw_voices if v.get("id")}
    replies: list[MesaReply] = []
    audio_used = False
    image_used = False
    # Destinatario único: solo esa voz, aunque el LLM haya devuelto otras.
    # Sin destinatario: orden del roster, con tope de voces por turno (default_agent primero).
    if mentioned:
        speakers: list[HubActor] = [mentioned]
        max_lines = MAX_LINES_SOLO
        cap = 1
    else:
        lead = resolve_actor(req.default_agent) or resolve_actor("augusto")
        speakers = ([lead] if lead else []) + [a for a in ROSTER[:MAX_VOICES] if not lead or a.id != lead.id]
        max_lines = MAX_LINES
        cap = MAX_TURN_VOICES
    for actor in speakers:
        if len(replies) >= cap:
            break
        spec = by_id.get(actor.id) or {}
        text = _clip(str(spec.get("text") or ""), max_lines)
        skip = bool(spec.get("skip"))
        if skip or not text:
            continue
        signed = prefix_reply(text, actor=actor, is_group=True)
        media = spec.get("media")
        item = MesaReply(actor_id=actor.id, display=actor.display, text=signed, media="none")
        if media == "audio" and not audio_used:
            b64 = await _tts_mp3_b64(re.sub(r"^[^:]+:\s*", "", signed, count=1)[:500] or text)
            if b64:
                item.media = "audio"
                item.audio_b64 = b64
                audio_used = True
        elif media == "image" and not image_used and actor.id == "sofia":
            b64 = await _image_png_b64(f"Pieza de contenido Simple, limpia, sin texto inventado. Tema: {text[:400]}")
            if b64:
                item.media = "image"
                item.image_b64 = b64
                item.caption = signed[:200]
                image_used = True
        replies.append(item)

    if not replies and (resp.reply_text or "").strip():
        actor = mentioned or resolve_actor("augusto")
        if actor:
            replies = [
                MesaReply(
                    actor_id=actor.id,
                    display=actor.display,
                    text=prefix_reply(resp.reply_text, actor=actor, is_group=True),
                )
            ]

    resp.replies = replies
    resp.reply_text = "\n\n".join(r.text for r in replies if r.text)
    if replies:
        resp.active_agent = replies[0].display
        resp.silent = False

    entries = [{"role": "user", "text": (req.text or req.media_text or "")[:500], "agent": speaker}]
    for r in replies:
        entries.append({"role": "assistant", "text": r.text[:800], "agent": r.display, "actor_id": r.actor_id})
    try:
        db.append_mesa_thread(session_phone, entries)
    except Exception as e:  # noqa: BLE001
        logger.warning("mesa thread save: %s", e)
    return resp


def group_nudge() -> str:
    groups = db.list_hub_groups()
    if not groups:
        return "Si es con el elenco, mejor en el grupo de staff."
    labels = [g.get("label") or g.get("phone") for g in groups[:3]]
    names = ", ".join(str(x) for x in labels if x)
    return f"Si es con el elenco, mejor en el grupo ({names})."
