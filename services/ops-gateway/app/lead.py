"""Lead mode: sales pitch for unmapped phones + admin WhatsApp alert."""
from __future__ import annotations

import logging
import os
from typing import Optional

from . import db
from .scheduler import send_evolution_text

logger = logging.getLogger("ops_gateway.lead")

ADMIN_PHONE = db.normalize_phone(os.getenv("OPS_ADMIN_PHONE", "5491170303709"))
ADMIN_JID = (os.getenv("OPS_ADMIN_JID") or ADMIN_PHONE).strip()
ADMIN_INSTANCE = os.getenv("OPS_ADMIN_EVOLUTION_INSTANCE", "AGUSTO").strip()
COOLDOWN_HOURS = int(os.getenv("OPS_LEAD_ALERT_COOLDOWN_HOURS", "6") or "6")

DEFAULT_PITCH = """Soy Augusto, el asistente de operaciones de *Simple*.

Con Simple podés:
• Atender WhatsApp con IA (texto, audio e imágenes)
• Consultar catálogo, stock, pedidos y pagos en tiempo real
• Crear pedidos y flujos con confirmación
• Tener agentes especializados por cuenta
• Programar recordatorios en el mismo chat

Tu número todavía no está vinculado a una cuenta. Ya avisé a un administrador para que te habilite el acceso.

Si querés, contame de tu negocio y te oriento mientras tanto."""


def sales_pitch() -> str:
    custom = (os.getenv("OPS_SALES_PITCH") or "").strip()
    return custom or DEFAULT_PITCH


async def notify_admin_lead(
    *,
    phone: str,
    text: str,
    trace_id: str,
    push_name: Optional[str] = None,
    bot: str = "augusto",
    profile_summary: Optional[str] = None,
) -> str:
    """Returns: sent | cooldown | failed."""
    phone = db.normalize_phone(phone)
    if not db.should_alert_lead(phone, cooldown_hours=COOLDOWN_HOURS):
        logger.info("lead alert skipped cooldown phone=%s", phone)
        return "cooldown"

    name = (push_name or "").strip() or "(sin nombre)"
    fiche = (profile_summary or "").strip()
    body = (
        f"Lead nuevo vía {bot.capitalize()}\n"
        f"Tel: {phone}\n"
        f"Nombre: {name}\n"
        + (f"{fiche}\n" if fiche else f"Msg: {(text or '[sin texto]')[:400]}\n")
        + f"trace: {trace_id}\n"
        f"Para habilitar: vincular phone→account en ops-gateway."
    )
    try:
        await send_evolution_text(
            instance=ADMIN_INSTANCE,
            number=ADMIN_JID,
            text=body,
        )
        db.record_lead_alert(phone, trace_id=trace_id, text=text)
        return "sent"
    except Exception as e:  # noqa: BLE001
        logger.warning("admin lead alert failed: %s", e)
        return "failed"
