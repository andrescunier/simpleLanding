"""Ensure legal/accounting/market skill agents exist on Simple accounts."""
from __future__ import annotations

import logging
from typing import Any, Optional
from uuid import uuid4

from . import db
from .country import resolve_account_country
from .skill_loader import (
    AGENT_TYPE_BY_SKILL,
    NAME_BY_SKILL,
    SKILL_IDS,
    SLUG_BY_SKILL,
    system_message_for_agent,
)

logger = logging.getLogger("ops_gateway.skill_agents")


def ensure_skill_agents(
    account_id: str,
    *,
    account_slug: Optional[str] = None,
) -> list[dict[str, Any]]:
    country = resolve_account_country(account_id)
    out: list[dict[str, Any]] = []
    for skill_id in SKILL_IDS:
        out.append(
            _upsert_skill_agent(
                account_id,
                skill_id=skill_id,
                account_slug=account_slug,
                country_code=country.country_code,
                country_label=country.label,
            )
        )
    return out


def _upsert_skill_agent(
    account_id: str,
    *,
    skill_id: str,
    account_slug: Optional[str],
    country_code: str,
    country_label: str,
) -> dict[str, Any]:
    slug = SLUG_BY_SKILL[skill_id]
    agent_type = AGENT_TYPE_BY_SKILL[skill_id]
    name = NAME_BY_SKILL[skill_id]
    sys_msg = system_message_for_agent(
        skill_id,
        account_id=account_id,
        account_slug=account_slug,
        country_code=country_code,
        country_label=country_label,
    )
    meta = {
        "linked_by": "ops-gateway",
        "skill_id": skill_id,
        "country_code": country_code,
        "supervised_by": "augusto",
    }
    cfg = {
        "skill_id": skill_id,
        "backend": "ops-gateway-skills",
        "country_code": country_code,
    }
    with db.connect() as conn:
        existing = conn.execute(
            """
            SELECT id::text FROM public.simple_agents
            WHERE account_id = %s::uuid AND slug = %s
            LIMIT 1
            """,
            (account_id, slug),
        ).fetchone()
        if existing:
            conn.execute(
                """
                UPDATE public.simple_agents
                SET name = %s,
                    agent_type = %s,
                    status = 'active',
                    enabled = true,
                    system_message = %s,
                    config = COALESCE(config, '{}'::jsonb) || %s::jsonb,
                    metadata = COALESCE(metadata, '{}'::jsonb) || %s::jsonb,
                    updated_at = now()
                WHERE id = %s::uuid
                """,
                (
                    name,
                    agent_type,
                    sys_msg,
                    db.json_dumps(cfg),
                    db.json_dumps(meta),
                    existing["id"],
                ),
            )
            aid = existing["id"]
        else:
            aid = str(uuid4())
            conn.execute(
                """
                INSERT INTO public.simple_agents (
                  id, account_id, slug, name, agent_type, status, enabled,
                  system_message, prompt_template, model_provider, config, metadata
                ) VALUES (
                  %s::uuid, %s::uuid, %s, %s, %s, 'active', true,
                  %s, '', 'openai', %s::jsonb, %s::jsonb
                )
                """,
                (
                    aid,
                    account_id,
                    slug,
                    name,
                    agent_type,
                    sys_msg,
                    db.json_dumps(cfg),
                    db.json_dumps(meta),
                ),
            )
    return {
        "id": aid,
        "slug": slug,
        "name": name,
        "agent_type": agent_type,
        "skill_id": skill_id,
        "enabled": True,
        "status": "active",
    }


def skill_id_from_agent(row: dict[str, Any]) -> Optional[str]:
    at = (row.get("agent_type") or "").lower()
    for sid, atype in AGENT_TYPE_BY_SKILL.items():
        if at == atype:
            return sid
    cfg = row.get("config") or {}
    if isinstance(cfg, dict) and cfg.get("skill_id"):
        return str(cfg["skill_id"])
    slug = (row.get("slug") or "").lower()
    for sid, s in SLUG_BY_SKILL.items():
        if slug == s:
            return sid
    return None
