"""Same-chat WhatsApp scheduled messages via Evolution."""
from __future__ import annotations

import asyncio
import logging
import os
import re
from datetime import datetime, timedelta, timezone
from typing import Optional
from zoneinfo import ZoneInfo

import httpx

from . import db

logger = logging.getLogger("ops_gateway.scheduler")

EVOLUTION_BASE_URL = os.getenv("EVOLUTION_BASE_URL", "http://evolution-api:8080").rstrip("/")
EVOLUTION_API_KEY = os.getenv("EVOLUTION_API_KEY", "").strip()
TZ = ZoneInfo(os.getenv("OPS_TZ", "America/Argentina/Buenos_Aires"))

CANCEL_RE = re.compile(r"^\s*cancelar\s+aviso\s+([A-Fa-f0-9]{6,12})\s*$", re.I)


def parse_schedule(text: str) -> Optional[tuple[datetime, str]]:
    """Return (run_at UTC, body) or None."""
    t = (text or "").strip()
    low = t.lower()

    # avisame/recordame en N minutos: body
    m = re.match(
        r"^\s*(?:avisame|avisáme|recordame|recordáme|mandame|mandáme)\s+en\s+(\d{1,3})\s*"
        r"(minutos?|mins?|horas?|hs?)\s*[:\-]?\s*(.+)$",
        t,
        flags=re.I | re.S,
    )
    if m:
        n = int(m.group(1))
        unit = m.group(2).lower()
        body = m.group(3).strip()
        if not body:
            return None
        delta = timedelta(hours=n) if unit.startswith("h") else timedelta(minutes=n)
        return datetime.now(timezone.utc) + delta, body

    # a las HH:MM [body]
    m2 = re.match(
        r"^\s*(?:avisame|avisáme|recordame|recordáme|mandame|mandáme)\s+"
        r"(?:mañana\s+)?a\s+las\s+(\d{1,2})(?::(\d{2}))?\s*(?:hs?)?\s*[:\-]?\s*(.+)$",
        t,
        flags=re.I | re.S,
    )
    if m2:
        hour = int(m2.group(1))
        minute = int(m2.group(2) or "0")
        body = m2.group(3).strip()
        if not body or hour > 23 or minute > 59:
            return None
        now_local = datetime.now(TZ)
        run_local = now_local.replace(hour=hour, minute=minute, second=0, microsecond=0)
        if "mañana" in low or run_local <= now_local:
            run_local = run_local + timedelta(days=1)
        return run_local.astimezone(timezone.utc), body

    return None


async def send_evolution_text(*, instance: str, number: str, text: str) -> None:
    if not EVOLUTION_API_KEY:
        raise RuntimeError("EVOLUTION_API_KEY not configured")
    url = f"{EVOLUTION_BASE_URL}/message/sendText/{instance}"
    async with httpx.AsyncClient(timeout=45) as client:
        resp = await client.post(
            url,
            headers={"apikey": EVOLUTION_API_KEY, "Content-Type": "application/json"},
            json={"number": number, "text": text},
        )
    if resp.status_code >= 400:
        raise RuntimeError(f"Evolution {resp.status_code}: {resp.text[:300]}")


async def send_evolution_audio(*, instance: str, number: str, audio_b64: str) -> None:
    if not EVOLUTION_API_KEY:
        raise RuntimeError("EVOLUTION_API_KEY not configured")
    url = f"{EVOLUTION_BASE_URL}/message/sendWhatsAppAudio/{instance}"
    async with httpx.AsyncClient(timeout=60) as client:
        resp = await client.post(
            url,
            headers={"apikey": EVOLUTION_API_KEY, "Content-Type": "application/json"},
            json={"number": number, "audio": audio_b64, "encoding": True},
        )
    if resp.status_code >= 400:
        raise RuntimeError(f"Evolution audio {resp.status_code}: {resp.text[:300]}")


async def send_evolution_image(*, instance: str, number: str, image_b64: str, caption: str = "") -> None:
    if not EVOLUTION_API_KEY:
        raise RuntimeError("EVOLUTION_API_KEY not configured")
    url = f"{EVOLUTION_BASE_URL}/message/sendMedia/{instance}"
    async with httpx.AsyncClient(timeout=60) as client:
        resp = await client.post(
            url,
            headers={"apikey": EVOLUTION_API_KEY, "Content-Type": "application/json"},
            json={
                "number": number,
                "mediatype": "image",
                "media": image_b64,
                "caption": caption or "",
            },
        )
    if resp.status_code >= 400:
        raise RuntimeError(f"Evolution image {resp.status_code}: {resp.text[:300]}")


async def worker_loop(stop_event: asyncio.Event) -> None:
    logger.info("scheduler worker started")
    while not stop_event.is_set():
        try:
            due = db.claim_due_messages(limit=20)
            for msg in due:
                try:
                    await send_evolution_text(
                        instance=msg["evolution_instance"],
                        number=msg["reply_jid"],
                        text=msg["body"],
                    )
                    db.mark_scheduled(msg["id"], ok=True)
                    logger.info("sent scheduled %s to %s", msg["id"], msg["phone"])
                except Exception as e:  # noqa: BLE001
                    logger.exception("failed scheduled %s", msg["id"])
                    db.mark_scheduled(msg["id"], ok=False, error=str(e))
        except Exception as e:  # noqa: BLE001
            logger.warning("scheduler tick failed: %s", e)
        try:
            await asyncio.wait_for(stop_event.wait(), timeout=30)
        except asyncio.TimeoutError:
            pass
    logger.info("scheduler worker stopped")
