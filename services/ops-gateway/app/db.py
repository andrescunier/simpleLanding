"""Postgres persistence for phone→tenant, sessions, scheduled messages."""
from __future__ import annotations

import json
import logging
import os
import re
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
from typing import Any, Iterator, Optional
from uuid import uuid4

import psycopg
from psycopg.rows import dict_row

logger = logging.getLogger("ops_gateway.db")

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://simpleuser:simplepass@pgbouncer:5432/simpledb",
).strip()
# SQLAlchemy-style URLs → psycopg
if DATABASE_URL.startswith("postgresql+psycopg2://"):
    DATABASE_URL = DATABASE_URL.replace("postgresql+psycopg2://", "postgresql://", 1)
elif DATABASE_URL.startswith("postgresql+psycopg://"):
    DATABASE_URL = DATABASE_URL.replace("postgresql+psycopg://", "postgresql://", 1)

DIAP_ACCOUNT = "bed2df35-717f-4900-a4b1-7c3a7fb59b7c"
SESSION_TTL_DAYS = 7


def normalize_phone(phone: str) -> str:
    return re.sub(r"\D", "", phone or "") or "unknown"


def session_pk(phone: str) -> str:
    """ops_sessions PK. Dashboard/group keys keep letters; WhatsApp stays digits."""
    raw = (phone or "").strip()
    if raw.startswith("dash") or raw.startswith("g"):
        cleaned = re.sub(r"[^A-Za-z0-9:_-]", "", raw)[:64]
        return cleaned or "unknown"
    return normalize_phone(raw)


def lookup_hub_allowlist(*, phone: str = "", group_jid: str = "") -> Optional[dict[str, Any]]:
    """Match staff hub allowlist (phone or group JID)."""
    digits = normalize_phone(phone)
    jid = (group_jid or "").strip().lower()
    jid_digits = re.sub(r"\D", "", jid)
    with connect() as conn:
        if jid or jid_digits:
            row = conn.execute(
                """
                SELECT phone, label, kind, default_agent, account_id::text AS account_id, active
                FROM public.simple_bot_allowed_phones
                WHERE active
                  AND kind = 'group_jid'
                  AND (
                    lower(phone) = %s
                    OR regexp_replace(phone, '\\D', '', 'g') = %s
                  )
                LIMIT 1
                """,
                (jid, jid_digits or "0"),
            ).fetchone()
            if row:
                return dict(row)
        if digits and digits != "unknown" and len(digits) >= 8:
            row = conn.execute(
                """
                SELECT phone, label, kind, default_agent, account_id::text AS account_id, active
                FROM public.simple_bot_allowed_phones
                WHERE active
                  AND COALESCE(kind, 'phone') = 'phone'
                  AND (
                    phone = %s
                    OR (length(phone) >= 10 AND %s LIKE ('%%' || phone))
                    OR (length(%s) >= 10 AND phone LIKE ('%%' || %s))
                  )
                LIMIT 1
                """,
                (digits, digits, digits, digits),
            ).fetchone()
            if row:
                return dict(row)
    return None


def account_slug_for_id(account_id: str) -> Optional[str]:
    with connect() as conn:
        row = conn.execute(
            "SELECT slug FROM public.simple_accounts WHERE id = %s::uuid LIMIT 1",
            (account_id,),
        ).fetchone()
    return (row or {}).get("slug") if row else None


def json_dumps(obj: Any) -> str:
    return json.dumps(obj, ensure_ascii=False, default=str)


@contextmanager
def connect() -> Iterator[psycopg.Connection]:
    conn = psycopg.connect(DATABASE_URL, row_factory=dict_row)
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_schema() -> None:
    with connect() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS whatsapp_phone_accounts (
              phone TEXT NOT NULL,
              account_id UUID NOT NULL,
              account_slug TEXT,
              label TEXT,
              is_active BOOLEAN NOT NULL DEFAULT true,
              created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
              PRIMARY KEY (phone, account_id)
            );
            CREATE TABLE IF NOT EXISTS ops_sessions (
              phone TEXT PRIMARY KEY,
              selected_account_id UUID,
              selected_slug TEXT,
              customer_id UUID,
              context_json JSONB NOT NULL DEFAULT '{}'::jsonb,
              selected_at TIMESTAMPTZ,
              updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
            );
            CREATE TABLE IF NOT EXISTS ops_scheduled_messages (
              id TEXT PRIMARY KEY,
              phone TEXT NOT NULL,
              account_id UUID,
              evolution_instance TEXT NOT NULL,
              reply_jid TEXT NOT NULL,
              body TEXT NOT NULL,
              run_at TIMESTAMPTZ NOT NULL,
              status TEXT NOT NULL DEFAULT 'pending',
              error TEXT,
              created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
              sent_at TIMESTAMPTZ
            );
            CREATE INDEX IF NOT EXISTS ops_sched_pending_idx
              ON ops_scheduled_messages (status, run_at);
            CREATE TABLE IF NOT EXISTS ops_lead_alerts (
              phone TEXT NOT NULL,
              notified_at TIMESTAMPTZ NOT NULL DEFAULT now(),
              trace_id TEXT,
              text TEXT,
              PRIMARY KEY (phone, notified_at)
            );
            CREATE INDEX IF NOT EXISTS ops_lead_alerts_phone_idx
              ON ops_lead_alerts (phone, notified_at DESC);
            CREATE TABLE IF NOT EXISTS ops_social_drafts (
              id TEXT PRIMARY KEY,
              phone TEXT NOT NULL,
              account_id UUID NOT NULL,
              agent_id UUID,
              body TEXT NOT NULL,
              status TEXT NOT NULL DEFAULT 'pending',
              country_code TEXT,
              created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
              decided_at TIMESTAMPTZ,
              decided_by_phone TEXT
            );
            CREATE INDEX IF NOT EXISTS ops_social_drafts_pending_idx
              ON ops_social_drafts (account_id, status, created_at DESC);
            CREATE TABLE IF NOT EXISTS ops_interlocutors (
              phone TEXT PRIMARY KEY,
              account_id UUID,
              profile_json JSONB NOT NULL DEFAULT '{}'::jsonb,
              created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
              updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
            );
            CREATE INDEX IF NOT EXISTS ops_interlocutors_account_idx
              ON ops_interlocutors (account_id, updated_at DESC);
            CREATE TABLE IF NOT EXISTS public.simple_bot_allowed_phones (
              phone text PRIMARY KEY,
              label text,
              active boolean NOT NULL DEFAULT TRUE,
              created_at timestamptz NOT NULL DEFAULT NOW(),
              updated_at timestamptz NOT NULL DEFAULT NOW()
            );
            ALTER TABLE public.simple_bot_allowed_phones
              ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'phone';
            ALTER TABLE public.simple_bot_allowed_phones
              ADD COLUMN IF NOT EXISTS default_agent text;
            """
        )
    logger.info("ops-gateway schema ready")


def should_alert_lead(phone: str, *, cooldown_hours: int = 6) -> bool:
    phone = normalize_phone(phone)
    with connect() as conn:
        row = conn.execute(
            """
            SELECT notified_at FROM ops_lead_alerts
            WHERE phone = %s
            ORDER BY notified_at DESC
            LIMIT 1
            """,
            (phone,),
        ).fetchone()
    if not row:
        return True
    notified_at = row["notified_at"]
    if notified_at.tzinfo is None:
        notified_at = notified_at.replace(tzinfo=timezone.utc)
    return notified_at < datetime.now(timezone.utc) - timedelta(hours=cooldown_hours)


def record_lead_alert(phone: str, *, trace_id: str, text: str) -> None:
    phone = normalize_phone(phone)
    with connect() as conn:
        conn.execute(
            """
            INSERT INTO ops_lead_alerts (phone, notified_at, trace_id, text)
            VALUES (%s, now(), %s, %s)
            """,
            (phone, trace_id, (text or "")[:500]),
        )


def list_phone_accounts(phone: str) -> list[dict[str, Any]]:
    phone = normalize_phone(phone)
    with connect() as conn:
        rows = conn.execute(
            """
            SELECT phone, account_id::text, account_slug, label, is_active
            FROM whatsapp_phone_accounts
            WHERE phone = %s AND is_active = true
            ORDER BY account_slug NULLS LAST, label NULLS LAST
            """,
            (phone,),
        ).fetchall()
    return [dict(r) for r in rows]


def upsert_phone_account(
    *,
    phone: str,
    account_id: str,
    account_slug: Optional[str] = None,
    label: Optional[str] = None,
    is_active: bool = True,
) -> dict[str, Any]:
    phone = normalize_phone(phone)
    with connect() as conn:
        conn.execute(
            """
            INSERT INTO whatsapp_phone_accounts (phone, account_id, account_slug, label, is_active)
            VALUES (%s, %s::uuid, %s, %s, %s)
            ON CONFLICT (phone, account_id) DO UPDATE SET
              account_slug = EXCLUDED.account_slug,
              label = EXCLUDED.label,
              is_active = EXCLUDED.is_active
            """,
            (phone, account_id, account_slug, label, is_active),
        )
    return {
        "phone": phone,
        "account_id": account_id,
        "account_slug": account_slug,
        "label": label,
        "is_active": is_active,
    }


def seed_default_phones(phones: list[str]) -> int:
    n = 0
    for p in phones:
        upsert_phone_account(
            phone=p,
            account_id=DIAP_ACCOUNT,
            account_slug="diap-arg",
            label="DIAP ARG",
            is_active=True,
        )
        n += 1
    return n


def get_session(phone: str) -> Optional[dict[str, Any]]:
    phone = session_pk(phone)
    with connect() as conn:
        row = conn.execute(
            """
            SELECT phone, selected_account_id::text, selected_slug,
                   customer_id::text, context_json, selected_at, updated_at
            FROM ops_sessions WHERE phone = %s
            """,
            (phone,),
        ).fetchone()
    if not row:
        return None
    data = dict(row)
    ctx = data.get("context_json") or {}
    if isinstance(ctx, str):
        try:
            ctx = json.loads(ctx)
        except json.JSONDecodeError:
            ctx = {}
    data["context_json"] = ctx
    return data


_UNSET = object()


def clear_session_selection(phone: str) -> None:
    phone = session_pk(phone)
    with connect() as conn:
        conn.execute(
            """
            UPDATE ops_sessions
            SET selected_account_id=NULL, selected_slug=NULL, selected_at=NULL, updated_at=now()
            WHERE phone=%s
            """,
            (phone,),
        )


def save_session(
    phone: str,
    *,
    selected_account_id: Any = _UNSET,
    selected_slug: Any = _UNSET,
    customer_id: Any = _UNSET,
    context: Optional[dict[str, Any]] = None,
    touch_selected: bool = False,
) -> dict[str, Any]:
    phone = session_pk(phone)
    existing = get_session(phone) or {}
    ctx = dict(existing.get("context_json") or {})
    if context:
        ctx.update(context)
    account_id = (
        existing.get("selected_account_id")
        if selected_account_id is _UNSET
        else selected_account_id
    )
    slug = existing.get("selected_slug") if selected_slug is _UNSET else selected_slug
    cust = existing.get("customer_id") if customer_id is _UNSET else customer_id
    selected_at = existing.get("selected_at")
    if touch_selected or (
        selected_account_id is not _UNSET
        and selected_account_id
        and selected_account_id != existing.get("selected_account_id")
    ):
        selected_at = datetime.now(timezone.utc)
    with connect() as conn:
        conn.execute(
            """
            INSERT INTO ops_sessions
              (phone, selected_account_id, selected_slug, customer_id, context_json, selected_at, updated_at)
            VALUES (%s, %s, %s, %s, %s::jsonb, %s, now())
            ON CONFLICT (phone) DO UPDATE SET
              selected_account_id = EXCLUDED.selected_account_id,
              selected_slug = EXCLUDED.selected_slug,
              customer_id = EXCLUDED.customer_id,
              context_json = EXCLUDED.context_json,
              selected_at = EXCLUDED.selected_at,
              updated_at = now()
            """,
            (
                phone,
                account_id,
                slug,
                cust,
                json.dumps(ctx),
                selected_at,
            ),
        )
    return get_session(phone) or {"phone": phone}


def session_selection_valid(sess: Optional[dict[str, Any]]) -> bool:
    if not sess or not sess.get("selected_account_id"):
        return False
    selected_at = sess.get("selected_at")
    if not selected_at:
        return True
    if selected_at.tzinfo is None:
        selected_at = selected_at.replace(tzinfo=timezone.utc)
    return selected_at >= datetime.now(timezone.utc) - timedelta(days=SESSION_TTL_DAYS)


def schedule_message(
    *,
    phone: str,
    account_id: Optional[str],
    evolution_instance: str,
    reply_jid: str,
    body: str,
    run_at: datetime,
) -> dict[str, Any]:
    phone = normalize_phone(phone)
    msg_id = uuid4().hex[:8].upper()
    if run_at.tzinfo is None:
        run_at = run_at.replace(tzinfo=timezone.utc)
    with connect() as conn:
        pending = conn.execute(
            "SELECT COUNT(*) AS c FROM ops_scheduled_messages WHERE phone=%s AND status='pending'",
            (phone,),
        ).fetchone()["c"]
        if pending >= 10:
            raise RuntimeError("Máximo 10 avisos pendientes por teléfono")
        max_at = datetime.now(timezone.utc) + timedelta(days=30)
        if run_at > max_at:
            raise RuntimeError("No se puede programar a más de 30 días")
        conn.execute(
            """
            INSERT INTO ops_scheduled_messages
              (id, phone, account_id, evolution_instance, reply_jid, body, run_at, status)
            VALUES (%s, %s, %s, %s, %s, %s, %s, 'pending')
            """,
            (msg_id, phone, account_id, evolution_instance, reply_jid, body, run_at),
        )
    return {
        "id": msg_id,
        "phone": phone,
        "run_at": run_at.isoformat(),
        "body": body,
        "status": "pending",
    }


def cancel_scheduled(phone: str, msg_id: str) -> bool:
    phone = normalize_phone(phone)
    with connect() as conn:
        cur = conn.execute(
            """
            UPDATE ops_scheduled_messages
            SET status='cancelled'
            WHERE id=%s AND phone=%s AND status='pending'
            """,
            (msg_id.upper(), phone),
        )
        return cur.rowcount > 0


def claim_due_messages(limit: int = 20) -> list[dict[str, Any]]:
    now = datetime.now(timezone.utc)
    with connect() as conn:
        rows = conn.execute(
            """
            SELECT id, phone, account_id::text, evolution_instance, reply_jid, body, run_at
            FROM ops_scheduled_messages
            WHERE status='pending' AND run_at <= %s
            ORDER BY run_at ASC
            LIMIT %s
            FOR UPDATE SKIP LOCKED
            """,
            (now, limit),
        ).fetchall()
        out = []
        for r in rows:
            conn.execute(
                "UPDATE ops_scheduled_messages SET status='sending' WHERE id=%s AND status='pending'",
                (r["id"],),
            )
            out.append(dict(r))
    return out


def mark_scheduled(msg_id: str, *, ok: bool, error: Optional[str] = None) -> None:
    with connect() as conn:
        if ok:
            conn.execute(
                """
                UPDATE ops_scheduled_messages
                SET status='sent', sent_at=now(), error=NULL
                WHERE id=%s
                """,
                (msg_id,),
            )
        else:
            conn.execute(
                """
                UPDATE ops_scheduled_messages
                SET status='failed', error=%s
                WHERE id=%s
                """,
                ((error or "")[:500], msg_id),
            )


def create_social_draft(
    *,
    phone: str,
    account_id: str,
    agent_id: Optional[str],
    body: str,
    country_code: Optional[str] = None,
) -> dict[str, Any]:
    phone = normalize_phone(phone)
    draft_id = uuid4().hex[:8].upper()
    with connect() as conn:
        pending = conn.execute(
            """
            SELECT COUNT(*) AS c FROM ops_social_drafts
            WHERE account_id=%s::uuid AND status='pending'
            """,
            (account_id,),
        ).fetchone()["c"]
        if pending >= 20:
            raise RuntimeError("Máximo 20 borradores de redes pendientes por cuenta")
        conn.execute(
            """
            INSERT INTO ops_social_drafts
              (id, phone, account_id, agent_id, body, status, country_code)
            VALUES (%s, %s, %s::uuid, %s, %s, 'pending', %s)
            """,
            (
                draft_id,
                phone,
                account_id,
                agent_id,
                body[:4000],
                country_code,
            ),
        )
    return {
        "id": draft_id,
        "phone": phone,
        "account_id": account_id,
        "body": body[:4000],
        "status": "pending",
        "country_code": country_code,
    }


def list_social_drafts(account_id: str, *, status: str = "pending", limit: int = 10) -> list[dict[str, Any]]:
    with connect() as conn:
        rows = conn.execute(
            """
            SELECT id, phone, account_id::text, agent_id::text, body, status,
                   country_code, created_at
            FROM ops_social_drafts
            WHERE account_id=%s::uuid AND status=%s
            ORDER BY created_at DESC
            LIMIT %s
            """,
            (account_id, status, limit),
        ).fetchall()
    return [dict(r) for r in rows]


def count_social_drafts(account_id: str, *, status: str = "pending") -> int:
    with connect() as conn:
        row = conn.execute(
            """
            SELECT COUNT(*) AS c FROM ops_social_drafts
            WHERE account_id=%s::uuid AND status=%s
            """,
            (account_id, status),
        ).fetchone()
    return int(row["c"] if row else 0)


def decide_social_draft(
    draft_id: str,
    *,
    account_id: str,
    phone: str,
    approve: bool,
) -> Optional[dict[str, Any]]:
    phone = normalize_phone(phone)
    new_status = "approved" if approve else "rejected"
    with connect() as conn:
        row = conn.execute(
            """
            UPDATE ops_social_drafts
            SET status=%s, decided_at=now(), decided_by_phone=%s
            WHERE id=%s AND account_id=%s::uuid AND status='pending'
            RETURNING id, phone, account_id::text, body, status, country_code
            """,
            (new_status, phone, draft_id.upper(), account_id),
        ).fetchone()
    return dict(row) if row else None


def list_hub_groups() -> list[dict[str, Any]]:
    with connect() as conn:
        rows = conn.execute(
            """
            SELECT phone, label, default_agent
            FROM public.simple_bot_allowed_phones
            WHERE active AND kind = 'group_jid'
            ORDER BY label NULLS LAST, phone
            """
        ).fetchall()
    return [dict(r) for r in rows]


def append_mesa_thread(phone: str, entries: list[dict[str, Any]], *, limit: int = 40) -> None:
    phone = session_pk(phone)
    sess = get_session(phone) or {}
    ctx = dict(sess.get("context_json") or {})
    thread = list(ctx.get("mesa_thread") or [])
    thread.extend(entries)
    ctx["mesa_thread"] = thread[-limit:]
    save_session(phone, context={"mesa_thread": ctx["mesa_thread"]})


def get_mesa_thread(phone: str) -> list[dict[str, Any]]:
    sess = get_session(phone) or {}
    ctx = dict(sess.get("context_json") or {})
    thread = ctx.get("mesa_thread") or []
    return thread if isinstance(thread, list) else []


def get_interlocutor(phone: str) -> Optional[dict[str, Any]]:
    phone = session_pk(phone)
    with connect() as conn:
        row = conn.execute(
            """
            SELECT phone, account_id::text, profile_json, updated_at
            FROM ops_interlocutors WHERE phone=%s
            """,
            (phone,),
        ).fetchone()
    if not row:
        return None
    data = dict(row)
    profile = data.get("profile_json") or {}
    if isinstance(profile, str):
        try:
            profile = json.loads(profile)
        except json.JSONDecodeError:
            profile = {}
    if not isinstance(profile, dict):
        profile = {}
    return profile


def save_interlocutor(
    phone: str,
    profile: dict[str, Any],
    *,
    account_id: Optional[str] = None,
) -> dict[str, Any]:
    phone = session_pk(phone)
    with connect() as conn:
        conn.execute(
            """
            INSERT INTO ops_interlocutors (phone, account_id, profile_json, updated_at)
            VALUES (%s, %s, %s::jsonb, now())
            ON CONFLICT (phone) DO UPDATE SET
              account_id = COALESCE(EXCLUDED.account_id, ops_interlocutors.account_id),
              profile_json = EXCLUDED.profile_json,
              updated_at = now()
            """,
            (phone, account_id, json.dumps(profile, ensure_ascii=False, default=str)),
        )
    return profile


def delete_interlocutor(phone: str) -> bool:
    phone = session_pk(phone)
    with connect() as conn:
        cur = conn.execute("DELETE FROM ops_interlocutors WHERE phone=%s", (phone,))
        return cur.rowcount > 0
