"""Incremental interlocutor profile capture per WhatsApp phone."""
from __future__ import annotations

import json
import logging
import os
import re
from datetime import datetime, timezone
from typing import Any, Optional

import httpx

from . import db

logger = logging.getLogger("ops_gateway.interlocutor")

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "").strip()
OPENAI_BASE_URL = os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1").rstrip("/")
CLASSIFY_MODEL = os.getenv("CLASSIFY_MODEL", "gpt-4o-mini")

PROFILE_FIELDS = (
    "preferred_name",
    "company",
    "industry",
    "role",
    "city",
    "country_declared",
    "need",
    "budget_range",
    "product_interest",
    "tone",
)

LEAD_SLOTS = ("preferred_name", "company", "industry", "need")


def empty_profile() -> dict[str, Any]:
    return {
        "fields": {},
        "sources": {},
        "push_name": None,
        "display_name": None,
        "person_id": None,
        "user_type": None,
        "account_id": None,
        "active_skill": None,
        "last_intent": None,
        "lead_slot_asked": None,
        "updated_at": None,
    }


def format_profile(profile: dict[str, Any]) -> str:
    fields = profile.get("fields") or {}
    group = (profile.get("kind") or "") == "group"
    lines = [
        "Ficha del grupo (una persona colectiva; quienes escriben son turnos):"
        if group
        else "Tu ficha (lo que tengo hasta ahora):"
    ]
    known = False
    if group and profile.get("last_speaker"):
        lines.append(f"• Último que habló: {profile['last_speaker']}")
        if profile.get("last_speaker_phone"):
            lines.append(f"• Teléfono de ese turno: {profile['last_speaker_phone']}")
        known = True
    if profile.get("display_name"):
        lines.append(f"• Nombre Simple: {profile['display_name']}")
        known = True
    if profile.get("push_name"):
        lines.append(f"• WhatsApp: {profile['push_name']}")
        known = True
    if profile.get("user_type"):
        lines.append(f"• Tipo: {profile['user_type']}")
    labels = {
        "preferred_name": "Nombre",
        "company": "Empresa",
        "industry": "Rubro",
        "role": "Rol",
        "city": "Ciudad",
        "country_declared": "País",
        "need": "Necesidad",
        "budget_range": "Presupuesto",
        "product_interest": "Interés",
        "tone": "Tono",
    }
    for k, label in labels.items():
        v = fields.get(k)
        if v:
            src = (profile.get("sources") or {}).get(k, "")
            extra = f" [{src}]" if src and src != "whatsapp" else ""
            lines.append(f"• {label}: {v}{extra}")
            known = True
    if profile.get("active_skill"):
        lines.append(f"• Skill activa: {profile['active_skill']}")
    if not known:
        lines.append("• (vacía) Contame tu nombre, empresa y qué necesitás.")
    lines.append("Comandos: `mi ficha` · `olvidar ficha`")
    return "\n".join(lines)


def profile_summary_for_prompt(profile: dict[str, Any]) -> str:
    fields = profile.get("fields") or {}
    bits = []
    if (profile.get("kind") or "") == "group":
        bits.append("tipo=grupo_persona")
        if profile.get("last_speaker"):
            bits.append(f"habla_ahora={profile['last_speaker']}")
        if profile.get("last_speaker_phone"):
            bits.append(f"habla_tel={profile['last_speaker_phone']}")
    if profile.get("display_name"):
        bits.append(f"nombre_simple={profile['display_name']}")
    if profile.get("push_name"):
        bits.append(f"push_name={profile['push_name']}")
    if profile.get("user_type"):
        bits.append(f"user_type={profile['user_type']}")
    for k in PROFILE_FIELDS:
        if fields.get(k):
            bits.append(f"{k}={fields[k]}")
    if not bits:
        return "Ficha interlocutor: (vacía)"
    return "Ficha interlocutor: " + "; ".join(bits)


def merge_identity(
    profile: dict[str, Any],
    *,
    push_name: Optional[str] = None,
    display_name: Optional[str] = None,
    person_id: Optional[str] = None,
    user_type: Optional[str] = None,
    account_id: Optional[str] = None,
) -> dict[str, Any]:
    p = dict(profile or empty_profile())
    p.setdefault("fields", {})
    p.setdefault("sources", {})
    if push_name:
        p["push_name"] = push_name.strip()
    if display_name:
        p["display_name"] = display_name.strip()
    if person_id:
        p["person_id"] = person_id
    if user_type:
        p["user_type"] = user_type
    if account_id:
        p["account_id"] = account_id
    # seed preferred_name from identity if empty
    if not (p["fields"].get("preferred_name")) and (display_name or push_name):
        p["fields"]["preferred_name"] = (display_name or push_name or "").strip()
        p["sources"]["preferred_name"] = "simple_db" if display_name else "whatsapp"
    p["updated_at"] = datetime.now(timezone.utc).isoformat()
    return p


def heuristic_extract(text: str) -> dict[str, str]:
    t = (text or "").strip()
    out: dict[str, str] = {}
    if not t:
        return out
    m = re.search(
        r"\b(?:me\s+llamo|soy|mi\s+nombre\s+es)\s+([A-ZÁÉÍÓÚÑ][\wÁÉÍÓÚáéíóúñ]+(?:\s+[A-ZÁÉÍÓÚÑ][\wÁÉÍÓÚáéíóúñ]+){0,2})",
        t,
        flags=re.I,
    )
    if m:
        out["preferred_name"] = m.group(1).strip()
    m = re.search(
        r"\b(?:mi\s+empresa\s+es|trabajo\s+en|somos|empresa[:\s]+)\s*([A-Za-z0-9ÁÉÍÓÚáéíóúñ .&_-]{2,60})",
        t,
        flags=re.I,
    )
    if m:
        out["company"] = m.group(1).strip(" .")
    m = re.search(
        r"\b(?:rubro|industria|sector)\s*(?:es|:)?\s*([A-Za-zÁÉÍÓÚáéíóúñ0-9 /_-]{2,40})",
        t,
        flags=re.I,
    )
    if m:
        out["industry"] = m.group(1).strip()
    m = re.search(
        r"\b(?:necesito|busco|quiero)\s+(.{5,120})$",
        t,
        flags=re.I,
    )
    if m and not re.search(r"\b(precio|stock|pedido|sku)\b", m.group(1), flags=re.I):
        out["need"] = m.group(1).strip(" .")
    m = re.search(r"\b(?:de|en)\s+(Buenos Aires|CABA|Córdoba|Rosario|Mendoza|Montevideo|Santiago)\b", t, flags=re.I)
    if m:
        out["city"] = m.group(1)
    return out


async def llm_extract(text: str, existing: dict[str, Any]) -> dict[str, str]:
    if not OPENAI_API_KEY or len((text or "").strip()) < 12:
        return {}
    system = (
        "Extraé SOLO hechos explícitos del mensaje del usuario para una ficha CRM. "
        "No inventes. Campos: preferred_name, company, industry, role, city, "
        "country_declared, need, budget_range, product_interest, tone. "
        "Respondé JSON con solo campos presentes."
    )
    body = {
        "model": CLASSIFY_MODEL,
        "temperature": 0,
        "response_format": {"type": "json_object"},
        "messages": [
            {"role": "system", "content": system},
            {
                "role": "user",
                "content": json.dumps(
                    {
                        "existing_fields": (existing or {}).get("fields") or {},
                        "message": text,
                    },
                    ensure_ascii=False,
                ),
            },
        ],
    }
    try:
        async with httpx.AsyncClient(timeout=20) as client:
            resp = await client.post(
                f"{OPENAI_BASE_URL}/chat/completions",
                headers={
                    "Authorization": f"Bearer {OPENAI_API_KEY}",
                    "Content-Type": "application/json",
                },
                json=body,
            )
        if resp.status_code >= 400:
            return {}
        content = (
            (((resp.json().get("choices") or [{}])[0].get("message") or {}).get("content"))
            or "{}"
        )
        data = json.loads(content)
        out: dict[str, str] = {}
        for k in PROFILE_FIELDS:
            v = data.get(k)
            if isinstance(v, str) and v.strip():
                out[k] = v.strip()[:200]
        return out
    except Exception as e:  # noqa: BLE001
        logger.warning("interlocutor llm_extract failed: %s", e)
        return {}


def apply_extracted(
    profile: dict[str, Any],
    extracted: dict[str, str],
    *,
    source: str = "whatsapp",
) -> dict[str, Any]:
    p = dict(profile or empty_profile())
    fields = dict(p.get("fields") or {})
    sources = dict(p.get("sources") or {})
    for k, v in extracted.items():
        if k not in PROFILE_FIELDS or not v:
            continue
        # do not overwrite simple_db with weaker inferred
        if sources.get(k) == "simple_db" and source == "inferred":
            continue
        fields[k] = v.strip()[:200]
        sources[k] = source
    p["fields"] = fields
    p["sources"] = sources
    p["updated_at"] = datetime.now(timezone.utc).isoformat()
    return p


async def update_from_turn(
    phone: str,
    text: str,
    *,
    push_name: Optional[str] = None,
    display_name: Optional[str] = None,
    person_id: Optional[str] = None,
    user_type: Optional[str] = None,
    account_id: Optional[str] = None,
    active_skill: Optional[str] = None,
    last_intent: Optional[str] = None,
) -> dict[str, Any]:
    phone = db.session_pk(phone)
    profile = db.get_interlocutor(phone) or empty_profile()
    profile = merge_identity(
        profile,
        push_name=push_name,
        display_name=display_name,
        person_id=person_id,
        user_type=user_type,
        account_id=account_id,
    )
    extracted = heuristic_extract(text)
    rich = len((text or "").split()) >= 6 or any(
        k in (text or "").lower() for k in ("empresa", "rubro", "necesito", "trabajo")
    )
    if rich:
        llm_bits = await llm_extract(text, profile)
        for k, v in llm_bits.items():
            extracted.setdefault(k, v)
    profile = apply_extracted(profile, extracted, source="whatsapp")
    if active_skill:
        profile["active_skill"] = active_skill
    if last_intent:
        profile["last_intent"] = last_intent
    db.save_interlocutor(phone, profile, account_id=account_id)
    return profile


def next_lead_question(profile: dict[str, Any]) -> Optional[str]:
    fields = (profile or {}).get("fields") or {}
    questions = {
        "preferred_name": "¿Cómo te llamás?",
        "company": "¿Cómo se llama tu empresa?",
        "industry": "¿Cuál es tu rubro?",
        "need": "¿Qué necesitás resolver con Simple?",
    }
    for slot in LEAD_SLOTS:
        if not fields.get(slot):
            return questions[slot]
    return None


def lead_admin_summary(profile: dict[str, Any], text: str) -> str:
    fields = (profile or {}).get("fields") or {}
    lines = []
    if profile.get("push_name"):
        lines.append(f"WA: {profile['push_name']}")
    if fields.get("preferred_name"):
        lines.append(f"Nombre: {fields['preferred_name']}")
    if fields.get("company"):
        lines.append(f"Empresa: {fields['company']}")
    if fields.get("industry"):
        lines.append(f"Rubro: {fields['industry']}")
    if fields.get("need"):
        lines.append(f"Necesidad: {fields['need']}")
    lines.append(f"Msg: {(text or '')[:300]}")
    return "\n".join(lines)
