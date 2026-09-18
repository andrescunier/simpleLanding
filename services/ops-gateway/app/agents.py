"""Tenant-scoped simple_agents hub."""
from __future__ import annotations

import logging
import re
from typing import Any, Optional

from . import db

logger = logging.getLogger("ops_gateway.agents")


def list_agents(account_id: str) -> list[dict[str, Any]]:
    with db.connect() as conn:
        rows = conn.execute(
            """
            SELECT id::text, slug, name, agent_type, status, enabled,
                   LEFT(COALESCE(system_message,''), 1) AS has_prompt
            FROM public.simple_agents
            WHERE account_id = %s
              AND status = 'active'
            ORDER BY
              CASE WHEN agent_type = 'social_media' THEN 0 ELSE 1 END,
              name NULLS LAST, slug
            LIMIT 50
            """,
            (account_id,),
        ).fetchall()
    return [dict(r) for r in rows]


def get_agent(account_id: str, *, agent_id: Optional[str] = None, slug: Optional[str] = None) -> Optional[dict[str, Any]]:
    with db.connect() as conn:
        if agent_id:
            row = conn.execute(
                """
                SELECT id::text, slug, name, agent_type, status, enabled, system_message, prompt_template
                FROM public.simple_agents
                WHERE account_id = %s AND id = %s::uuid
                LIMIT 1
                """,
                (account_id, agent_id),
            ).fetchone()
        elif slug:
            row = conn.execute(
                """
                SELECT id::text, slug, name, agent_type, status, enabled, system_message, prompt_template
                FROM public.simple_agents
                WHERE account_id = %s AND slug = %s
                LIMIT 1
                """,
                (account_id, slug),
            ).fetchone()
        else:
            return None
    return dict(row) if row else None


def format_agents(agents: list[dict[str, Any]], *, active_id: Optional[str] = None) -> str:
    if not agents:
        return "No hay agentes asociados a esta cuenta."
    lines = ["Agentes de tu cuenta Simple:"]
    for i, a in enumerate(agents, start=1):
        mark = " ← activo" if active_id and a.get("id") == active_id else ""
        paused = "" if a.get("enabled", True) else " [pausado]"
        at = a.get("agent_type") or ""
        slug = a.get("slug") or ""
        if at == "social_media" or "redes" in slug or "sofia" in slug:
            tag = " [Sofía · contenido]"
        elif at.startswith("skill_") or slug.startswith("skill-"):
            tag = " [skill]"
        else:
            tag = ""
        lines.append(
            f"{i}) {a.get('name') or a.get('slug')} (`{a.get('slug')}`){tag}{paused}{mark}"
        )
    lines.append("Para usar uno: `usar agente 1` / `usar agente legal|contable|mercado|sofia`.")
    lines.append("Sofía / redes: `estado redes` / `pausar redes` / `activar redes` / `orquesta: …`.")
    lines.append("Ficha: `mi ficha` / `olvidar ficha`.")
    return "\n".join(lines)


def parse_use_agent(text: str) -> Optional[str]:
    """Return index as str digits or slug."""
    t = (text or "").strip()
    m = re.match(
        r"^\s*(?:usar|activ[ae]|cambiar)\s+agente\s+#?(\d{1,2}|[a-z0-9_-]{2,64})\s*$",
        t,
        flags=re.I,
    )
    if m:
        return m.group(1)
    m2 = re.match(r"^\s*agente\s+#?(\d{1,2}|[a-z0-9_-]{2,64})\s*$", t, flags=re.I)
    if m2:
        return m2.group(1)
    return None


def resolve_agent_choice(account_id: str, choice: str) -> Optional[dict[str, Any]]:
    from .hub import AGENT_SLUG_ALIASES, _fold

    agents = list_agents(account_id)
    if not agents:
        return None
    token = (choice or "").strip()
    if token.isdigit():
        idx = int(token) - 1
        if 0 <= idx < len(agents):
            return get_agent(account_id, agent_id=agents[idx]["id"])
        return None
    slug = AGENT_SLUG_ALIASES.get(_fold(token), token.lower())
    found = get_agent(account_id, slug=slug)
    if found:
        return found
    folded = _fold(token)
    for a in agents:
        if _fold(a.get("slug") or "") == folded or _fold(a.get("name") or "") == folded:
            return get_agent(account_id, agent_id=a["id"])
    return None
