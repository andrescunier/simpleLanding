"""Social media agent: Simple account link + simpleCreadorContenido crew supervision."""
from __future__ import annotations

import json
import logging
import re
from typing import Any, Optional
from uuid import uuid4

from . import content_gateway as cg
from . import db
from .country import AccountCountry, resolve_account_country

logger = logging.getLogger("ops_gateway.social")

SOCIAL_SLUG = "redes-sociales"
SOCIAL_AGENT_TYPE = "social_media"
SOCIAL_DISPLAY_NAME = "Sofía"
CREW_NAMES = ("orquesta", "drive", "manual", "creativa", "calidad", "veracidad")
PROJECT_PATH = r"C:\simpleCreadorContenido"


def _social_system_message(
    account_id: str,
    account_slug: Optional[str],
    country: AccountCountry,
    content_tenant: Optional[str],
) -> str:
    slug = account_slug or account_id[:8]
    tenant_line = (
        f"Tenant de contenido (Drive/simpleAgency): {content_tenant}."
        if content_tenant
        else "Sin tenant de contenido mapeado; pedí `tenant redes LACHACRA`."
    )
    return (
        f"Sos Sofía, la actora de contenido y redes de la cuenta Simple `{slug}` "
        f"(account_id={account_id}, país={country.label}/{country.country_code}).\n"
        f"Backend de creación: simpleAgency / simpleCreadorContenido ({PROJECT_PATH}).\n"
        f"{tenant_line}\n"
        "Crew que orquestás: orquesta, drive, manual, creativa, calidad, veracidad (Agent Gateway :8787).\n"
        "REGLAS:\n"
        "1) Solo contenido de ESTA cuenta Simple / tenant mapeado.\n"
        "2) Nunca inventes precios/stock ERP ni afirmaciones no verificadas.\n"
        "3) Publicación/aprobación de borradores: CONFIRMAR REDES <token>.\n"
        "4) Publicidad según país de la cuenta.\n"
        "5) Augusto puede pausar/activar a Sofía (estado redes / activar redes).\n"
        "6) Para producir: `orquesta: …`, `creativa: …`, etc.\n"
        "7) Manual de marca: si piden armar/completar manual → `manual: …` "
        "o comando `armar manual` / `manual marca`.\n"
        "8) No operás ERP ni ventas: eso es Augusto / Francisco / Nicolás.\n"
    )


def is_social_agent(row: dict[str, Any]) -> bool:
    slug = (row.get("slug") or "").lower()
    name = (row.get("name") or "").lower()
    at = (row.get("agent_type") or "").lower()
    if at == SOCIAL_AGENT_TYPE:
        return True
    if slug in {SOCIAL_SLUG, "social", "social-media", "redes", "sofia"}:
        return True
    if "redes" in slug or "social" in slug or "sofia" in slug:
        return True
    if "redes" in name or "social" in name or "sofía" in name or "sofia" in name:
        return True
    return False


def _as_dict(val: Any) -> dict[str, Any]:
    if isinstance(val, dict):
        return val
    if isinstance(val, str) and val.strip():
        try:
            data = json.loads(val)
            return data if isinstance(data, dict) else {}
        except json.JSONDecodeError:
            return {}
    return {}


def find_social_agent(account_id: str) -> Optional[dict[str, Any]]:
    with db.connect() as conn:
        rows = conn.execute(
            """
            SELECT id::text, slug, name, agent_type, status, enabled,
                   system_message, config, metadata
            FROM public.simple_agents
            WHERE account_id = %s::uuid
              AND status <> 'archived'
            ORDER BY updated_at DESC
            """,
            (account_id,),
        ).fetchall()
    social = [dict(r) for r in rows if is_social_agent(dict(r))]
    if not social:
        return None
    for a in social:
        if a.get("slug") == SOCIAL_SLUG:
            a["config"] = _as_dict(a.get("config"))
            a["metadata"] = _as_dict(a.get("metadata"))
            return a
    out = social[0]
    out["config"] = _as_dict(out.get("config"))
    out["metadata"] = _as_dict(out.get("metadata"))
    return out


def ensure_social_agent(
    account_id: str,
    *,
    account_slug: Optional[str] = None,
    content_tenant_id: Optional[str] = None,
) -> dict[str, Any]:
    existing = find_social_agent(account_id)
    country = resolve_account_country(account_id)
    cfg = _as_dict(existing.get("config") if existing else {})
    tenant = cg.resolve_content_tenant(
        account_slug,
        agent_config=cfg,
        explicit=content_tenant_id,
    )
    if tenant:
        cfg["content_tenant_id"] = tenant
    cfg.update(
        {
            "backend": "simpleCreadorContenido",
            "project_path": PROJECT_PATH,
            "content_gateway_base": cg.CONTENT_GATEWAY_BASE,
            "crew": list(CREW_NAMES),
        }
    )
    sys_msg = _social_system_message(account_id, account_slug, country, tenant)
    meta = {
        "linked_by": "ops-gateway",
        "country_code": country.country_code,
        "supervised_by": "augusto",
        "content_project": "simpleCreadorContenido",
        "content_tenant_id": tenant,
    }

    if existing:
        with db.connect() as conn:
            conn.execute(
                """
                UPDATE public.simple_agents
                SET name = %s,
                    system_message = %s,
                    agent_type = %s,
                    config = COALESCE(config, '{}'::jsonb) || %s::jsonb,
                    metadata = COALESCE(metadata, '{}'::jsonb) || %s::jsonb,
                    updated_at = now()
                WHERE id = %s::uuid
                """,
                (
                    SOCIAL_DISPLAY_NAME,
                    sys_msg,
                    SOCIAL_AGENT_TYPE,
                    db.json_dumps(cfg),
                    db.json_dumps(meta),
                    existing["id"],
                ),
            )
        return find_social_agent(account_id) or existing

    with db.connect() as conn:
        row = conn.execute(
            """
            INSERT INTO public.simple_agents (
              id, account_id, slug, name, agent_type, status, enabled,
              system_message, prompt_template, model_provider, config, metadata
            ) VALUES (
              %s::uuid, %s::uuid, %s, %s, %s, 'active', true,
              %s, '', 'openai', %s::jsonb, %s::jsonb
            )
            RETURNING id::text, slug, name, agent_type, status, enabled,
                      system_message, config, metadata
            """,
            (
                str(uuid4()),
                account_id,
                SOCIAL_SLUG,
                SOCIAL_DISPLAY_NAME,
                SOCIAL_AGENT_TYPE,
                sys_msg,
                db.json_dumps(cfg),
                db.json_dumps(meta),
            ),
        ).fetchone()
    out = dict(row)
    out["config"] = _as_dict(out.get("config"))
    out["metadata"] = _as_dict(out.get("metadata"))
    return out


def set_social_enabled(account_id: str, enabled: bool) -> Optional[dict[str, Any]]:
    ag = ensure_social_agent(account_id)
    with db.connect() as conn:
        conn.execute(
            """
            UPDATE public.simple_agents
            SET enabled = %s, updated_at = now()
            WHERE id = %s::uuid
            """,
            (enabled, ag["id"]),
        )
    return find_social_agent(account_id)


def set_content_tenant(account_id: str, tenant_id: str, *, account_slug: Optional[str] = None) -> dict[str, Any]:
    return ensure_social_agent(
        account_id,
        account_slug=account_slug,
        content_tenant_id=tenant_id.strip().upper(),
    )


async def format_social_status(
    ag: dict[str, Any],
    country: AccountCountry,
    drafts_pending: int,
    *,
    account_slug: Optional[str] = None,
) -> str:
    state = "ACTIVO" if ag.get("enabled") and ag.get("status") == "active" else "PAUSADO"
    cfg = _as_dict(ag.get("config"))
    tenant = cg.resolve_content_tenant(account_slug, agent_config=cfg)
    lines = [
        f"Sofía · contenido — cuenta Simple país {country.label} ({country.country_code})",
        f"• Nombre: {ag.get('name')} (`{ag.get('slug')}`)",
        f"• Estado hub: {state}",
        f"• Proyecto: simpleCreadorContenido (`{PROJECT_PATH}`)",
        f"• Tenant contenido: {tenant or 'sin mapear'}",
        f"• Borradores pendientes (ops): {drafts_pending}",
    ]
    if not cg.configured():
        lines.append("• Content Gateway: no configurado (CONTENT_GATEWAY_KEY/BASE)")
    else:
        try:
            h = await cg.health()
            lines.append(
                f"• Content Gateway: OK dry_run={h.get('dry_run_allowed')} "
                f"cursor={h.get('cursor_configured')} drive={h.get('drive_root')}"
            )
            crew = await cg.list_crew()
            if crew:
                names = ", ".join(c.get("public_name") or c.get("alias") or "?" for c in crew)
                lines.append(f"• Crew: {names}")
            if tenant:
                detail = await cg.get_tenant(tenant)
                if detail:
                    lines.append(
                        f"• Tenant Drive: {detail.get('drive_root') or 's/d'} "
                        f"(brand={detail.get('has_brand')}, discovery={detail.get('discovery_status')})"
                    )
                else:
                    lines.append(
                        f"• Tenant `{tenant}` no encontrado en gateway "
                        "(revisá carpeta D:\\GoogleDrive\\<TENANT>; BOU vs BOU-REDES)."
                    )
        except Exception as e:  # noqa: BLE001
            lines.append(f"• Content Gateway: OFFLINE ({e})")
    lines.append(
        "Comandos: `pausar/activar redes` · `tenant redes LACHACRA` · "
        "`armar manual` / `manual marca` · `manual: …` · "
        "`orquesta: …` / `creativa: …` · `job redes ID` · `borrador redes: …`"
    )
    return "\n".join(lines)


def parse_social_command(text: str) -> Optional[tuple[str, Optional[str]]]:
    """Return (action, payload) or None."""
    t = (text or "").strip()
    low = t.lower()
    if re.search(r"\b(estado|status)\s+(de\s+)?redes\b|\bredes\s+(estado|status)\b", low):
        return ("status", None)
    if re.search(r"\b(pausar|desactivar|apagar)\s+redes\b", low):
        return ("pause", None)
    if re.search(r"\b(activar|reanudar|prender)\s+redes\b", low):
        return ("resume", None)
    # Sofía arma el Manual de Marca del tenant
    m_manual = re.match(
        r"^\s*(?:armar|generar|crear|completar|actualizar)\s+(?:el\s+)?manual(?:\s+de\s+marca)?\s*(?:[:\-]\s*(.+))?$",
        t,
        flags=re.I | re.S,
    )
    if m_manual:
        return ("brand_manual", (m_manual.group(1) or "").strip() or None)
    if re.search(r"^\s*manual\s+(?:de\s+)?marca\b", low):
        rest = re.sub(r"^\s*manual\s+(?:de\s+)?marca\s*[:\-]?\s*", "", t, flags=re.I).strip()
        return ("brand_manual", rest or None)
    if re.search(r"\b(pendientes?\s+redes|borradores?\s+redes)\b", low):
        return ("list_drafts", None)
    if re.search(r"\b(equipo\s+redes|crew\s+redes)\b", low):
        return ("crew", None)
    m_tenant = re.match(r"^\s*tenant\s+redes\s+([A-Za-z0-9_-]{2,64})\s*$", t, flags=re.I)
    if m_tenant:
        return ("set_tenant", m_tenant.group(1).upper())
    m_job = re.match(r"^\s*job\s+redes\s+([A-Za-z0-9_-]{4,64})\s*$", t, flags=re.I)
    if m_job:
        return ("job", m_job.group(1))
    m = re.match(r"^\s*borrador\s+redes\s*[:\-]\s*(.+)$", t, flags=re.I | re.S)
    if m:
        return ("draft", m.group(1).strip())
    m2 = re.match(r"^\s*CONFIRMAR\s+REDES\s+([A-Za-z0-9]{4,16})\s*$", t, flags=re.I)
    if m2:
        return ("confirm", m2.group(1).upper())
    m3 = re.match(r"^\s*RECHAZAR\s+REDES\s+([A-Za-z0-9]{4,16})\s*$", t, flags=re.I)
    if m3:
        return ("reject", m3.group(1).upper())
    m_crew = re.match(
        rf"^\s*({'|'.join(CREW_NAMES)})\s*[,:]\s*(.+)$",
        t,
        flags=re.I | re.S,
    )
    if m_crew:
        return ("crew_run", f"{m_crew.group(1).lower()}|{m_crew.group(2).strip()}")
    if re.search(r"\b(agente\s+de\s+redes|usar\s+redes|vincular\s+redes)\b", low):
        return ("ensure", None)
    return None
