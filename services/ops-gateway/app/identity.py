"""Resolve WhatsApp phone against Simple people/users/partners."""
from __future__ import annotations

import logging
import re
from dataclasses import dataclass, field
from typing import Any, Optional

from . import db

logger = logging.getLogger("ops_gateway.identity")

STAFF_ROLES = {
    "admin",
    "sysadmin",
    "operator",
    "warehouse",
    "viewer",
    "ecommerce",
}


@dataclass
class AccountOption:
    account_id: str
    account_slug: Optional[str] = None
    label: Optional[str] = None
    source: str = "simple"  # simple | ops_map


@dataclass
class IdentityMatch:
    phone: str
    found: bool = False
    user_type: str = "unknown"  # staff | customer | supplier | unknown
    person_id: Optional[str] = None
    user_id: Optional[str] = None
    display_name: Optional[str] = None
    email: Optional[str] = None
    roles: list[str] = field(default_factory=list)
    partner_types: list[str] = field(default_factory=list)
    accounts: list[AccountOption] = field(default_factory=list)
    matched_phone: Optional[str] = None


def phone_candidates(phone: str) -> list[str]:
    """Generate match variants for AR WhatsApp / local formats."""
    digits = re.sub(r"\D", "", phone or "")
    if not digits or digits == "unknown":
        return []
    cands: list[str] = [digits]
    # strip country 54
    if digits.startswith("54") and len(digits) > 10:
        cands.append(digits[2:])
    # mobile with 9 after country: 54911...
    if digits.startswith("549") and len(digits) > 11:
        cands.append(digits[3:])  # 11...
        cands.append("9" + digits[3:])
    # leading 0 local
    for base in list(cands):
        if not base.startswith("0") and len(base) >= 8:
            cands.append("0" + base)
        if base.startswith("0"):
            cands.append(base.lstrip("0"))
        # 15 prefix old mobile
        if base.startswith("15") and len(base) > 8:
            cands.append(base[2:])
        if not base.startswith("15") and len(base) in (8, 10):
            cands.append("15" + base[-8:])
    # last 8/9/10
    for n in (10, 9, 8):
        if len(digits) >= n:
            cands.append(digits[-n:])
    # unique preserve order
    out: list[str] = []
    seen = set()
    for c in cands:
        c = c.strip()
        if len(c) < 6 or c in seen:
            continue
        seen.add(c)
        out.append(c)
    return out


def _classify(roles: list[str], partner_types: list[str]) -> str:
    roles_l = {r.lower() for r in roles if r}
    pts = {p.lower() for p in partner_types if p}
    if roles_l & STAFF_ROLES:
        return "staff"
    if "supplier" in roles_l or "supplier" in pts or "both" in pts:
        # both customer+supplier → prefer supplier if only supplier role, else customer if customer role
        if "customer" in roles_l or "customer" in pts:
            if "supplier" in roles_l and "customer" not in roles_l:
                return "supplier"
            if "customer" in roles_l:
                return "customer"
            return "customer"
        return "supplier"
    if "customer" in roles_l or "customer" in pts or "ecommerce" in roles_l:
        return "customer"
    if roles_l or pts:
        return "customer"
    return "unknown"


def lookup_simple_identity(phone: str) -> IdentityMatch:
    phone_n = db.normalize_phone(phone)
    cands = phone_candidates(phone_n)
    match = IdentityMatch(phone=phone_n)
    if not cands:
        return match

    with db.connect() as conn:
        # Find people by normalized phone variants
        rows = conn.execute(
            """
            SELECT
              p.id::text AS person_id,
              p.first_name,
              p.last_name,
              p.phone AS matched_phone,
              p.email AS person_email,
              regexp_replace(COALESCE(p.phone,''), '[^0-9]', '', 'g') AS phone_digits
            FROM simple_people p
            WHERE regexp_replace(COALESCE(p.phone,''), '[^0-9]', '', 'g') = ANY(%s)
               OR right(regexp_replace(COALESCE(p.phone,''), '[^0-9]', '', 'g'), 10) = ANY(%s)
               OR right(regexp_replace(COALESCE(p.phone,''), '[^0-9]', '', 'g'), 8) = ANY(%s)
            ORDER BY p.updated_at DESC NULLS LAST
            LIMIT 20
            """,
            (cands, [c for c in cands if len(c) >= 8][:30], [c[-8:] for c in cands if len(c) >= 8][:30]),
        ).fetchall()

        if not rows:
            return match

        # Prefer exact-ish longer match
        def score(r: dict) -> int:
            d = r.get("phone_digits") or ""
            if d == phone_n:
                return 100
            if phone_n.endswith(d) or d.endswith(phone_n[-10:] if len(phone_n) >= 10 else phone_n):
                return 80
            return 50

        people = sorted([dict(r) for r in rows], key=score, reverse=True)
        primary = people[0]
        person_ids = [p["person_id"] for p in people]
        match.found = True
        match.person_id = primary["person_id"]
        match.matched_phone = primary.get("matched_phone")
        match.display_name = (
            f"{primary.get('first_name') or ''} {primary.get('last_name') or ''}".strip() or None
        )
        match.email = primary.get("person_email")

        # Users linked to these people
        users = conn.execute(
            """
            SELECT
              u.id::text AS user_id,
              u.account_id::text AS account_id,
              u.role,
              u.status,
              u.email,
              a.slug AS account_slug,
              a.name AS account_name
            FROM simple_users u
            LEFT JOIN simple_accounts a ON a.id = u.account_id
            WHERE u.person_id = ANY(%s::uuid[])
              AND COALESCE(u.status, 'active') = 'active'
            """,
            (person_ids,),
        ).fetchall()

        accounts: dict[str, AccountOption] = {}
        roles: list[str] = []
        for u in users:
            ud = dict(u)
            if ud.get("role"):
                roles.append(str(ud["role"]))
            if not match.user_id:
                match.user_id = ud.get("user_id")
            if ud.get("email") and not match.email:
                match.email = ud.get("email")
            aid = ud.get("account_id")
            if aid:
                accounts[aid] = AccountOption(
                    account_id=aid,
                    account_slug=ud.get("account_slug"),
                    label=ud.get("account_name") or ud.get("account_slug"),
                    source="simple",
                )

        # Memberships
        if match.user_id or users:
            user_ids = [dict(u)["user_id"] for u in users if dict(u).get("user_id")]
            if user_ids:
                mems = conn.execute(
                    """
                    SELECT
                      m.account_id::text AS account_id,
                      m.role,
                      m.status,
                      a.slug AS account_slug,
                      a.name AS account_name
                    FROM simple_user_account_memberships m
                    LEFT JOIN simple_accounts a ON a.id = m.account_id
                    WHERE m.user_id = ANY(%s::uuid[])
                      AND COALESCE(m.status, 'active') = 'active'
                    """,
                    (user_ids,),
                ).fetchall()
                for m in mems:
                    md = dict(m)
                    if md.get("role"):
                        roles.append(str(md["role"]))
                    aid = md.get("account_id")
                    if aid and aid not in accounts:
                        accounts[aid] = AccountOption(
                            account_id=aid,
                            account_slug=md.get("account_slug"),
                            label=md.get("account_name") or md.get("account_slug"),
                            source="simple",
                        )

        # Business partners by person
        partners = conn.execute(
            """
            SELECT
              bp.id::text AS partner_id,
              bp.account_id::text AS account_id,
              bp.partner_type,
              bp.name AS partner_name,
              bp.status,
              a.slug AS account_slug,
              a.name AS account_name
            FROM simple_business_partners bp
            LEFT JOIN simple_accounts a ON a.id = bp.account_id
            WHERE bp.person_id = ANY(%s::uuid[])
              AND COALESCE(bp.status, 'active') = 'active'
            """,
            (person_ids,),
        ).fetchall()
        partner_types: list[str] = []
        for p in partners:
            pd = dict(p)
            if pd.get("partner_type"):
                partner_types.append(str(pd["partner_type"]))
            aid = pd.get("account_id")
            if aid and aid not in accounts:
                accounts[aid] = AccountOption(
                    account_id=aid,
                    account_slug=pd.get("account_slug"),
                    label=pd.get("account_name")
                    or pd.get("partner_name")
                    or pd.get("account_slug"),
                    source="simple",
                )

        match.roles = sorted(set(roles))
        match.partner_types = sorted(set(partner_types))
        match.user_type = _classify(match.roles, match.partner_types)
        match.accounts = list(accounts.values())

    return match


def merge_account_options(
    simple_accounts: list[AccountOption],
    ops_rows: list[dict[str, Any]],
) -> list[dict[str, Any]]:
    """Merge Simple + ops map; ops map can add/override labels."""
    by_id: dict[str, dict[str, Any]] = {}
    for a in simple_accounts:
        by_id[a.account_id] = {
            "account_id": a.account_id,
            "account_slug": a.account_slug,
            "label": a.label or a.account_slug,
            "source": a.source,
        }
    for row in ops_rows:
        aid = row["account_id"]
        if aid in by_id:
            # ops can enrich label/slug
            if row.get("account_slug"):
                by_id[aid]["account_slug"] = row.get("account_slug")
            if row.get("label"):
                by_id[aid]["label"] = row.get("label")
            by_id[aid]["source"] = "simple+ops_map"
        else:
            by_id[aid] = {
                "account_id": aid,
                "account_slug": row.get("account_slug"),
                "label": row.get("label") or row.get("account_slug"),
                "source": "ops_map",
            }
    return list(by_id.values())
