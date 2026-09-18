"""Load country-aware skill packs (SKILL.md) for Augusto hub."""
from __future__ import annotations

import logging
import re
from dataclasses import dataclass
from pathlib import Path
from typing import Optional

logger = logging.getLogger("ops_gateway.skill_loader")

# Packs live next to app/ or in /app/skills inside the container
_CANDIDATE_ROOTS = [
    Path(__file__).resolve().parents[1] / "skills",
    Path("/app/skills"),
]

SKILL_IDS = ("legal", "accounting", "market")

SKILL_ALIASES = {
    "legal": "legal",
    "juridico": "legal",
    "jurídico": "legal",
    "accounting": "accounting",
    "contable": "accounting",
    "contabilidad": "accounting",
    "impuestos": "accounting",
    "market": "market",
    "mercado": "market",
    "analista": "market",
    "analista-mercado": "market",
}

AGENT_TYPE_BY_SKILL = {
    "legal": "skill_legal",
    "accounting": "skill_accounting",
    "market": "skill_market",
}

SLUG_BY_SKILL = {
    "legal": "skill-legal",
    "accounting": "skill-contable",
    "market": "skill-mercado",
}

NAME_BY_SKILL = {
    "legal": "Skill Legal",
    "accounting": "Skill Contable",
    "market": "Skill Mercado",
}


@dataclass
class SkillPack:
    skill_id: str
    name: str
    description: str
    body: str
    path: Path

    @property
    def agent_type(self) -> str:
        return AGENT_TYPE_BY_SKILL[self.skill_id]

    @property
    def slug(self) -> str:
        return SLUG_BY_SKILL[self.skill_id]


def _skills_root() -> Path:
    for root in _CANDIDATE_ROOTS:
        if root.is_dir():
            return root
    return _CANDIDATE_ROOTS[0]


def _parse_frontmatter(text: str) -> tuple[dict[str, str], str]:
    if not text.startswith("---"):
        return {}, text
    parts = text.split("---", 2)
    if len(parts) < 3:
        return {}, text
    meta_raw, body = parts[1], parts[2].lstrip("\n")
    meta: dict[str, str] = {}
    key = None
    buf: list[str] = []
    for line in meta_raw.splitlines():
        if re.match(r"^[a-zA-Z0-9_-]+:\s*", line):
            if key:
                meta[key] = " ".join(buf).strip().strip("\"'")
            k, _, v = line.partition(":")
            key = k.strip()
            val = v.strip()
            if val == ">" or val == "|":
                buf = []
            else:
                buf = [val] if val else []
        elif key and (line.startswith("  ") or line.startswith("\t") or not line.strip()):
            if line.strip():
                buf.append(line.strip())
        elif key:
            meta[key] = " ".join(buf).strip().strip("\"'")
            key = None
            buf = []
    if key:
        meta[key] = " ".join(buf).strip().strip("\"'")
    return meta, body


def load_skill(skill_id: str) -> Optional[SkillPack]:
    sid = SKILL_ALIASES.get((skill_id or "").strip().lower(), (skill_id or "").strip().lower())
    if sid not in SKILL_IDS:
        return None
    path = _skills_root() / sid / "SKILL.md"
    if not path.is_file():
        logger.warning("skill pack missing: %s", path)
        return None
    text = path.read_text(encoding="utf-8")
    meta, body = _parse_frontmatter(text)
    return SkillPack(
        skill_id=sid,
        name=meta.get("name") or sid,
        description=meta.get("description") or "",
        body=body.strip(),
        path=path,
    )


def resolve_skill_id(text: str) -> Optional[str]:
    """Map free text / agent slug to skill id."""
    t = (text or "").strip().lower()
    if not t:
        return None
    if t in SKILL_ALIASES:
        return SKILL_ALIASES[t]
    for alias, sid in SKILL_ALIASES.items():
        if alias in t:
            return sid
    for sid, slug in SLUG_BY_SKILL.items():
        if slug in t or sid in t:
            return sid
    return None


def skill_prompt_block(
    skill_id: str,
    *,
    country_code: str,
    country_label: str,
    max_chars: int = 3500,
) -> str:
    pack = load_skill(skill_id)
    if not pack:
        return ""
    header = (
        f"SKILL ACTIVA: {pack.name} ({pack.skill_id})\n"
        f"PAÍS OBLIGATORIO: {country_label} ({country_code})\n"
    )
    body = pack.body[:max_chars]
    return header + body


def system_message_for_agent(
    skill_id: str,
    *,
    account_id: str,
    account_slug: Optional[str],
    country_code: str,
    country_label: str,
) -> str:
    pack = load_skill(skill_id)
    slug = account_slug or account_id[:8]
    base = (
        f"Sos la skill `{skill_id}` del hub Augusto para la cuenta Simple `{slug}` "
        f"(account_id={account_id}).\n"
        f"País de referencia: {country_label} ({country_code}).\n"
        "No inventes datos ERP ni normas de otro país. Coordinás con Augusto ops.\n"
    )
    if not pack:
        return base
    return base + "\n" + pack.body[:3000]
