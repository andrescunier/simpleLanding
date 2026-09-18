"""Resolve WhatsApp phone → Simple identity + tenant account(s)."""
from __future__ import annotations

import re
from dataclasses import dataclass, field
from typing import Any, Optional

from . import db
from .identity import IdentityMatch, lookup_simple_identity, merge_account_options


@dataclass
class TenantResolution:
    status: str  # ok | lead | clarify | select
    phone: str
    account_id: Optional[str] = None
    account_slug: Optional[str] = None
    label: Optional[str] = None
    options: Optional[list[dict]] = None
    reply_text: Optional[str] = None
    user_type: str = "unknown"
    person_id: Optional[str] = None
    user_id: Optional[str] = None
    display_name: Optional[str] = None
    identity: Optional[dict[str, Any]] = field(default=None, repr=False)


def format_options(options: list[dict], *, user_type: str = "", display_name: str = "") -> str:
    who = display_name or "usuario"
    tip = f" ({user_type})" if user_type and user_type != "unknown" else ""
    lines = [f"Hola {who}{tip}. Tenés varias cuentas. Elegí una respondiendo el número:"]
    for i, opt in enumerate(options, start=1):
        slug = opt.get("account_slug") or str(opt.get("account_id") or "")[:8]
        label = opt.get("label") or slug
        src = opt.get("source") or ""
        extra = f" [{src}]" if src and src != "simple" else ""
        lines.append(f"{i}) {label} ({slug}){extra}")
    lines.append("También: `cambiar cuenta` para volver a elegir.")
    return "\n".join(lines)


def _identity_payload(ident: IdentityMatch) -> dict[str, Any]:
    return {
        "found": ident.found,
        "user_type": ident.user_type,
        "person_id": ident.person_id,
        "user_id": ident.user_id,
        "display_name": ident.display_name,
        "email": ident.email,
        "roles": ident.roles,
        "partner_types": ident.partner_types,
        "matched_phone": ident.matched_phone,
    }


def _collect_options(phone: str) -> tuple[IdentityMatch, list[dict]]:
    ident = lookup_simple_identity(phone)
    ops_rows = db.list_phone_accounts(phone)
    options = merge_account_options(ident.accounts, ops_rows)
    return ident, options


def resolve_tenant(phone: str, text: str = "", *, session_phone: Optional[str] = None) -> TenantResolution:
    phone = db.normalize_phone(phone)
    ident, options = _collect_options(phone)
    ident_payload = _identity_payload(ident)
    sess_key = db.session_pk(session_phone or phone)

    # No Simple identity and no ops map → lead
    if not options:
        return TenantResolution(
            status="lead",
            phone=phone,
            user_type=ident.user_type if ident.found else "unknown",
            person_id=ident.person_id,
            user_id=ident.user_id,
            display_name=ident.display_name,
            identity=ident_payload,
        )

    low = (text or "").strip().lower()
    if re.match(r"^\s*cambiar\s+cuenta\b", low):
        db.clear_session_selection(sess_key)
        return TenantResolution(
            status="clarify",
            phone=phone,
            options=options,
            reply_text=format_options(
                options, user_type=ident.user_type, display_name=ident.display_name or ""
            ),
            user_type=ident.user_type,
            person_id=ident.person_id,
            user_id=ident.user_id,
            display_name=ident.display_name,
            identity=ident_payload,
        )

    sess = db.get_session(sess_key)

    # Explicit numeric selection
    m = re.match(r"^\s*(?:cuenta|tenant|usar)?\s*#?\s*(\d{1,2})\s*$", (text or "").strip(), re.I)
    if m and options:
        idx = int(m.group(1)) - 1
        if 0 <= idx < len(options):
            opt = options[idx]
            db.save_session(
                sess_key,
                selected_account_id=opt["account_id"],
                selected_slug=opt.get("account_slug"),
                touch_selected=True,
                context={
                    "identity": ident_payload,
                    "user_type": ident.user_type,
                    "person_id": ident.person_id,
                    "user_id": ident.user_id,
                    "display_name": ident.display_name,
                },
            )
            return TenantResolution(
                status="ok",
                phone=phone,
                account_id=opt["account_id"],
                account_slug=opt.get("account_slug"),
                label=opt.get("label"),
                reply_text=f"Listo, cuenta activa: {opt.get('label') or opt.get('account_slug')}.",
                user_type=ident.user_type,
                person_id=ident.person_id,
                user_id=ident.user_id,
                display_name=ident.display_name,
                identity=ident_payload,
            )

    m2 = re.match(r"^\s*cuenta\s+([a-z0-9_-]{2,64})\s*$", (text or "").strip(), re.I)
    if m2:
        slug = m2.group(1).lower()
        for opt in options:
            if (opt.get("account_slug") or "").lower() == slug:
                db.save_session(
                    sess_key,
                    selected_account_id=opt["account_id"],
                    selected_slug=opt.get("account_slug"),
                    touch_selected=True,
                    context={
                        "identity": ident_payload,
                        "user_type": ident.user_type,
                        "person_id": ident.person_id,
                        "user_id": ident.user_id,
                        "display_name": ident.display_name,
                    },
                )
                return TenantResolution(
                    status="ok",
                    phone=phone,
                    account_id=opt["account_id"],
                    account_slug=opt.get("account_slug"),
                    label=opt.get("label"),
                    reply_text=f"Listo, cuenta activa: {opt.get('label') or slug}.",
                    user_type=ident.user_type,
                    person_id=ident.person_id,
                    user_id=ident.user_id,
                    display_name=ident.display_name,
                    identity=ident_payload,
                )

    if len(options) == 1:
        opt = options[0]
        db.save_session(
            sess_key,
            selected_account_id=opt["account_id"],
            selected_slug=opt.get("account_slug"),
            touch_selected=not db.session_selection_valid(sess),
            context={
                "identity": ident_payload,
                "user_type": ident.user_type,
                "person_id": ident.person_id,
                "user_id": ident.user_id,
                "display_name": ident.display_name,
            },
        )
        return TenantResolution(
            status="ok",
            phone=phone,
            account_id=opt["account_id"],
            account_slug=opt.get("account_slug"),
            label=opt.get("label"),
            user_type=ident.user_type,
            person_id=ident.person_id,
            user_id=ident.user_id,
            display_name=ident.display_name,
            identity=ident_payload,
        )

    # Multi: reuse valid selection if still in options
    if db.session_selection_valid(sess):
        aid = sess.get("selected_account_id")
        for opt in options:
            if opt["account_id"] == aid:
                db.save_session(
                    sess_key,
                    context={
                        "identity": ident_payload,
                        "user_type": ident.user_type,
                        "person_id": ident.person_id,
                        "user_id": ident.user_id,
                        "display_name": ident.display_name,
                    },
                )
                return TenantResolution(
                    status="ok",
                    phone=phone,
                    account_id=opt["account_id"],
                    account_slug=opt.get("account_slug"),
                    label=opt.get("label"),
                    user_type=ident.user_type,
                    person_id=ident.person_id,
                    user_id=ident.user_id,
                    display_name=ident.display_name,
                    identity=ident_payload,
                )

    if sess_key != phone:
        speaker_sess = db.get_session(phone)
        if db.session_selection_valid(speaker_sess):
            aid = speaker_sess.get("selected_account_id")
            for opt in options:
                if opt["account_id"] == aid:
                    db.save_session(
                        sess_key,
                        selected_account_id=opt["account_id"],
                        selected_slug=opt.get("account_slug"),
                        touch_selected=True,
                        context={
                            "identity": ident_payload,
                            "user_type": ident.user_type,
                            "person_id": ident.person_id,
                            "user_id": ident.user_id,
                            "display_name": ident.display_name,
                        },
                    )
                    return TenantResolution(
                        status="ok",
                        phone=phone,
                        account_id=opt["account_id"],
                        account_slug=opt.get("account_slug"),
                        label=opt.get("label"),
                        user_type=ident.user_type,
                        person_id=ident.person_id,
                        user_id=ident.user_id,
                        display_name=ident.display_name,
                        identity=ident_payload,
                    )

    if str(sess_key).startswith("g") and options:
        opt = options[0]
        db.save_session(
            sess_key,
            selected_account_id=opt["account_id"],
            selected_slug=opt.get("account_slug"),
            touch_selected=True,
            context={
                "identity": ident_payload,
                "user_type": ident.user_type,
                "person_id": ident.person_id,
                "user_id": ident.user_id,
                "display_name": ident.display_name,
            },
        )
        return TenantResolution(
            status="ok",
            phone=phone,
            account_id=opt["account_id"],
            account_slug=opt.get("account_slug"),
            label=opt.get("label"),
            user_type=ident.user_type,
            person_id=ident.person_id,
            user_id=ident.user_id,
            display_name=ident.display_name,
            identity=ident_payload,
        )

    return TenantResolution(
        status="clarify",
        phone=phone,
        options=options,
        reply_text=format_options(
            options, user_type=ident.user_type, display_name=ident.display_name or ""
        ),
        user_type=ident.user_type,
        person_id=ident.person_id,
        user_id=ident.user_id,
        display_name=ident.display_name,
        identity=ident_payload,
    )
