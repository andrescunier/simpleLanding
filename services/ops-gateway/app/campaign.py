"""DIAP sorteo / campaign: parse form WA, register participant, notify admin."""
from __future__ import annotations

import json
import logging
import os
import re
from typing import Any, Optional
from urllib import error as urlerror
from urllib import request as urlrequest

from . import db
from .scheduler import send_evolution_text

logger = logging.getLogger("ops_gateway.campaign")

DIAP_ACCOUNT = os.getenv("OPS_DIAP_ACCOUNT_ID", "bed2df35-717f-4900-a4b1-7c3a7fb59b7c")
API_BASE = os.getenv("OPS_PLATFORM_API", "https://api.cumar.com.ar").rstrip("/")
API_EMAIL = os.getenv("OPS_CAMPAIGN_API_EMAIL", "qa@diapstore.com")
API_PASSWORD = os.getenv("OPS_CAMPAIGN_API_PASSWORD", "Hola4751..")
ADMIN_PHONE = db.normalize_phone(os.getenv("OPS_CAMPAIGN_ADMIN_PHONE", "5491168381207"))
EVO_INSTANCE = os.getenv("OPS_ADMIN_EVOLUTION_INSTANCE", "SORTEO").strip() or "SORTEO"

SORTEO_MARKERS = re.compile(
    r"(quiero\s+participar\s+del\s+sorteo|quiero\s+completar\s+mis\s+datos\s+para\s+el\s+sorteo|"
    r"ruleta\s+de\s+premios|customer\s*id\s*:)",
    re.I,
)


def is_sorteo_message(text: str) -> bool:
    t = (text or "").strip()
    if not t:
        return False
    if SORTEO_MARKERS.search(t):
        return True
    has_name = bool(re.search(r"nombre\s*:", t, re.I))
    has_dni = bool(re.search(r"\bdni\s*:", t, re.I))
    return has_name and has_dni


def _field(text: str, label: str) -> str:
    m = re.search(rf"{label}\s*:\s*(.+)$", text, re.I | re.M)
    if not m:
        return ""
    return m.group(1).strip()


def parse_sorteo_fields(text: str) -> dict[str, str]:
    raw = text or ""
    nombre = _field(raw, "Nombre")
    first = ""
    last = ""
    if nombre:
        parts = nombre.split(None, 1)
        first = parts[0]
        last = parts[1] if len(parts) > 1 else ""
    phone = re.sub(r"\D+", "", _field(raw, r"Tel[eé]fono") or _field(raw, "WhatsApp") or "")
    customer_id = _field(raw, r"Customer\s*ID") or _field(raw, "commerce_id") or ""
    customer_id = customer_id.strip()
    if customer_id.lower() in ("", "—", "-", "n/a", "na"):
        customer_id = ""
    return {
        "first_name": first or "Participante",
        "last_name": last or "Sorteo",
        "dni": re.sub(r"\D+", "", _field(raw, "DNI")),
        "phone": phone,
        "commerce_name": _field(raw, "Comercio") or _field(raw, "Nombre del comercio"),
        "customer_id": customer_id,
    }


def _http_json(method: str, path: str, *, token: Optional[str] = None, body: Any = None) -> tuple[int, dict]:
    data = None if body is None else json.dumps(body, ensure_ascii=False).encode("utf-8")
    headers = {
        "Accept": "application/json",
        "Content-Type": "application/json",
        "X-Account-ID": DIAP_ACCOUNT,
        "X-Account-Slug": "diap-arg",
        "User-Agent": "ops-gateway-campaign/1.0",
    }
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urlrequest.Request(f"{API_BASE}{path}", data=data, headers=headers, method=method)
    try:
        with urlrequest.urlopen(req, timeout=45) as resp:  # noqa: S310
            raw = resp.read().decode("utf-8")
            return resp.status, json.loads(raw) if raw else {}
    except urlerror.HTTPError as e:
        raw = e.read().decode("utf-8", "replace")
        try:
            payload = json.loads(raw) if raw else {}
        except json.JSONDecodeError:
            payload = {"detail": raw[:400]}
        return e.code, payload


def _login() -> str:
    status, payload = _http_json(
        "POST",
        "/api/auth/login",
        body={"email": API_EMAIL, "password": API_PASSWORD},
    )
    if status >= 400:
        raise RuntimeError(f"campaign login {status}: {payload}")
    data = payload.get("data") or payload
    token = data.get("access_token")
    if not token:
        raise RuntimeError("campaign login: no access_token")
    return str(token)


def register_participant(fields: dict[str, str], *, fallback_phone: str) -> dict[str, Any]:
    phone = db.normalize_phone(fields.get("phone") or fallback_phone)
    if len(phone) < 8:
        raise RuntimeError("Teléfono inválido para el sorteo")
    body: dict[str, Any] = {
        "phone": phone,
        "first_name": fields.get("first_name") or "Participante",
        "last_name": fields.get("last_name") or "Sorteo",
        "document_number": fields.get("dni") or None,
        "commerce_name": fields.get("commerce_name") or None,
        "metadata": {
            "commerce_name": fields.get("commerce_name") or "",
            "document_number": fields.get("dni") or "",
            "source": "ops_gateway_sorteo",
        },
    }
    cid = (fields.get("customer_id") or "").strip()
    if re.fullmatch(
        r"[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}",
        cid,
    ):
        body["business_partner_id"] = cid
        body["customer_id"] = cid
        body["commerce_id"] = cid
    body = {k: v for k, v in body.items() if v is not None}
    token = _login()
    status, payload = _http_json(
        "POST",
        f"/api/accounts/{DIAP_ACCOUNT}/campaign-participants",
        token=token,
        body=body,
    )
    if status >= 400:
        raise RuntimeError(f"register {status}: {payload}")
    data = payload.get("data") or payload
    return data if isinstance(data, dict) else {}


def format_agent_reply(data: dict[str, Any], template: str | None = None) -> str:
    first = str(data.get("first_name") or "")
    code = str(data.get("public_code") or "")
    url = str(data.get("roulette_url") or "")
    if not url and code:
        url = f"https://diapstore.com/campana/ruleta?id={code}"
    tpl = (template or "").strip() or (
        "Listo {first_name}! Tu código es {code}. "
        "1) Sorteo Lotería Nacional 17/08: te confirmamos el número por este chat. "
        "2) Ruleta de premios: {url}"
    )
    msg = (
        tpl.replace("{first_name}", first)
        .replace("{code}", code)
        .replace("{url}", url)
    )
    if data.get("already_existed"):
        msg = "Ya estabas registrado.\n\n" + msg
    return msg


async def notify_admin_registration(
    data: dict[str, Any],
    *,
    from_phone: str,
    evolution_instance: str | None = None,
) -> None:
    if not ADMIN_PHONE:
        return
    name = f"{data.get('first_name') or ''} {data.get('last_name') or ''}".strip()
    commerce = ""
    meta = data.get("metadata") if isinstance(data.get("metadata"), dict) else {}
    commerce = str(
        data.get("commerce_name")
        or meta.get("commerce_name")
        or ""
    )
    text = (
        "Alta sorteo DIAP\n"
        f"Participante: {name or '-'}\n"
        f"Tel chat: {from_phone}\n"
        f"Tel form: {data.get('phone') or '-'}\n"
        f"DNI: {data.get('document_number') or meta.get('document_number') or '-'}\n"
        f"Comercio: {commerce or '-'}\n"
        f"Codigo: {data.get('public_code') or '-'}\n"
        f"Ruleta: {data.get('roulette_url') or '-'}"
    )
    instance = (evolution_instance or "").strip() or EVO_INSTANCE
    try:
        await send_evolution_text(instance=instance, number=ADMIN_PHONE, text=text)
    except Exception as e:  # noqa: BLE001
        logger.warning("admin sorteo notify failed: %s", e)


async def handle_sorteo_turn(
    *,
    text: str,
    phone: str,
    evolution_instance: str | None = None,
) -> Optional[str]:
    """If message is sorteo registration, process and return reply text."""
    if not is_sorteo_message(text):
        return None
    fields = parse_sorteo_fields(text)
    data = register_participant(fields, fallback_phone=phone)
    await notify_admin_registration(
        data,
        from_phone=phone,
        evolution_instance=evolution_instance,
    )
    return format_agent_reply(data)
