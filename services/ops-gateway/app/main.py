"""Ops Gateway API: tenant-by-phone, durable sessions, schedule, Hermes escalate."""
from __future__ import annotations

import asyncio
import logging
import os
from contextlib import asynccontextmanager
from typing import Any, Optional

from fastapi import Depends, FastAPI, HTTPException

from . import db
from .audit import AUDIT
from .auth import OPS_API_TOKEN, require_auth
from .mcp_client import MCP_API_KEY, get_mcp
from .hub import roster_public, dashboard_mesa_key
from .models import (
    ConfirmRequest,
    ConfirmResponse,
    NotifyTextRequest,
    PhoneAccountRequest,
    TurnRequest,
    TurnResponse,
)
from .router import handle_confirm, handle_turn
from .scheduler import EVOLUTION_API_KEY, send_evolution_text, worker_loop

APP_NAME = "ops-gateway"
VERSION = "0.8.0"
logger = logging.getLogger("ops_gateway")

_stop_event: Optional[asyncio.Event] = None
_worker_task: Optional[asyncio.Task] = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    global _stop_event, _worker_task
    logging.basicConfig(level=logging.INFO)
    db.init_schema()
    seed_phones = [
        p.strip()
        for p in os.getenv(
            "OPS_SEED_PHONES",
            "5491100000001,5491100000002,5491100000003,5491170303709",
        ).split(",")
        if p.strip()
    ]
    try:
        n = db.seed_default_phones(seed_phones)
        logger.info("seeded %s phone mappings to DIAP", n)
    except Exception as e:  # noqa: BLE001
        logger.warning("seed failed: %s", e)

    _stop_event = asyncio.Event()
    _worker_task = asyncio.create_task(worker_loop(_stop_event))
    yield
    if _stop_event:
        _stop_event.set()
    if _worker_task:
        try:
            await asyncio.wait_for(_worker_task, timeout=5)
        except Exception:  # noqa: BLE001
            _worker_task.cancel()


app = FastAPI(title=APP_NAME, version=VERSION, lifespan=lifespan)


@app.get("/health")
async def health() -> dict[str, Any]:
    db_ok = False
    try:
        with db.connect() as conn:
            conn.execute("SELECT 1")
        db_ok = True
    except Exception as e:  # noqa: BLE001
        logger.warning("health db: %s", e)
    return {
        "status": "ok" if db_ok else "degraded",
        "service": APP_NAME,
        "version": VERSION,
        "auth_required": bool(OPS_API_TOKEN),
        "mcp_configured": bool(MCP_API_KEY),
        "openai_configured": bool(os.getenv("OPENAI_API_KEY", "").strip()),
        "evolution_configured": bool(EVOLUTION_API_KEY),
        "db_ok": db_ok,
        "audit": AUDIT.stats(),
    }


@app.post("/v1/turn", response_model=TurnResponse)
async def turn(req: TurnRequest, _: None = Depends(require_auth)) -> TurnResponse:
    return await handle_turn(req)


@app.get("/v1/hub/roster")
async def hub_roster(_: None = Depends(require_auth)) -> dict[str, Any]:
    return {"ok": True, "actors": roster_public()}


@app.get("/v1/hub/thread")
async def hub_thread(
    account_id: Optional[str] = None,
    group_jid: Optional[str] = None,
    session: Optional[str] = None,
    _: None = Depends(require_auth),
) -> dict[str, Any]:
    from .hub import group_session_key

    key = (session or "").strip()
    if not key and account_id:
        key = dashboard_mesa_key(account_id)
    if not key and group_jid:
        key = group_session_key(group_jid)
    if not key:
        raise HTTPException(status_code=400, detail="account_id, group_jid or session required")
    return {
        "ok": True,
        "session": key,
        "messages": db.get_mesa_thread(key),
        "account_id": account_id,
    }


@app.post("/v1/confirm", response_model=ConfirmResponse)
async def confirm(req: ConfirmRequest, _: None = Depends(require_auth)) -> ConfirmResponse:
    return await handle_confirm(req)


@app.post("/v1/admin/phone-accounts")
async def admin_phone_account(req: PhoneAccountRequest, _: None = Depends(require_auth)) -> dict[str, Any]:
    try:
        row = db.upsert_phone_account(
            phone=req.phone,
            account_id=req.account_id,
            account_slug=req.account_slug,
            label=req.label,
            is_active=req.is_active,
        )
        return {"ok": True, "row": row}
    except Exception as e:  # noqa: BLE001
        raise HTTPException(status_code=400, detail=str(e)[:300]) from e


@app.get("/v1/admin/phone-accounts/{phone}")
async def admin_list_phone(phone: str, _: None = Depends(require_auth)) -> dict[str, Any]:
    return {"ok": True, "phone": db.normalize_phone(phone), "accounts": db.list_phone_accounts(phone)}


@app.get("/v1/sessions/{phone}")
async def get_session(phone: str, _: None = Depends(require_auth)) -> dict[str, Any]:
    sess = db.get_session(phone)
    return {"ok": True, "session": sess, "hermes_session_id": db.session_pk(phone)}


@app.get("/v1/stats")
async def stats(_: None = Depends(require_auth)) -> dict[str, Any]:
    return {"ok": True, **AUDIT.stats(), "mcp_ready": get_mcp().configured}


@app.post("/v1/notify-text")
async def notify_text(req: NotifyTextRequest, _: None = Depends(require_auth)) -> dict[str, Any]:
    """Best-effort Evolution send (used by campaign spin admin alerts)."""
    instance = (req.instance or os.getenv("OPS_ADMIN_EVOLUTION_INSTANCE", "AGUSTO")).strip()
    try:
        await send_evolution_text(instance=instance, number=req.number, text=req.text)
        return {"ok": True, "instance": instance}
    except Exception as e:  # noqa: BLE001
        raise HTTPException(status_code=502, detail=str(e)[:300]) from e
