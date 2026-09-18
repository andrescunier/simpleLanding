"""Tier 2: cheap structured intent extraction (no prices invented)."""
from __future__ import annotations

import json
import logging
import os
import re
from typing import Any, Optional

import httpx
from pydantic import BaseModel, Field

logger = logging.getLogger("ops_gateway.classify")

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "").strip()
OPENAI_BASE_URL = os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1").rstrip("/")
CLASSIFY_MODEL = os.getenv("CLASSIFY_MODEL", "gpt-4o-mini")


class ExtractedIntent(BaseModel):
    intent: str = "unknown"
    sku: Optional[str] = None
    query: Optional[str] = None
    order_id: Optional[str] = None
    order_number: Optional[str] = None
    customer_id: Optional[str] = None
    customer_name: Optional[str] = None
    items_json: Optional[str] = None
    needs_clarify: bool = False
    clarify_question: Optional[str] = None
    escalate_hermes: bool = False
    confidence: float = 0.0


INTENTS = {
    "product_lookup",
    "order_status",
    "help",
    "create_order",
    "confirm_write",
    "schedule_message",
    "customer_lookup",
    "payments_summary",
    "list_agents",
    "legal_ref",
    "accounting_ref",
    "market_brief",
    "draft_message",
    "public_research",
    "multi_step_ops",
    "unknown",
}


async def classify_text(text: str) -> ExtractedIntent:
    """LLM JSON extract; falls back to heuristic if no key / failure."""
    if not OPENAI_API_KEY:
        return heuristic_classify(text)
    system = (
        "Extraé intent estructurado para un bot de ops ERP WhatsApp. "
        "NUNCA inventes precios, stock ni IDs. "
        "Intents válidos: product_lookup, order_status, help, create_order, "
        "confirm_write, schedule_message, customer_lookup, payments_summary, list_agents, "
        "legal_ref, accounting_ref, market_brief, draft_message, public_research, multi_step_ops, unknown. "
        "Si piden precio/stock/producto → product_lookup con query/sku. "
        "Si piden estado de pedido → order_status. "
        "Si piden crear pedido → create_order (items_json como string JSON si podés). "
        "Si piden norma/ley/contrato/laboral → legal_ref con query. "
        "Si piden IVA/impuestos/monotributo/contable → accounting_ref con query. "
        "Si piden competencia/tendencias/brief de mercado → market_brief + escalate_hermes true. "
        "Si piden armar mail/mensaje/borrador → draft_message + escalate_hermes true. "
        "Si investigá/web → public_research + escalate_hermes true. "
        "Respondé SOLO JSON."
    )
    body = {
        "model": CLASSIFY_MODEL,
        "temperature": 0,
        "response_format": {"type": "json_object"},
        "messages": [
            {"role": "system", "content": system},
            {
                "role": "user",
                "content": (
                    "Schema: "
                    '{"intent":str,"sku":str|null,"query":str|null,"order_id":str|null,'
                    '"order_number":str|null,"customer_id":str|null,"customer_name":str|null,'
                    '"items_json":str|null,"needs_clarify":bool,"clarify_question":str|null,'
                    '"escalate_hermes":bool,"confidence":float}\n'
                    f"Mensaje: {text}"
                ),
            },
        ],
    }
    try:
        async with httpx.AsyncClient(timeout=30) as client:
            resp = await client.post(
                f"{OPENAI_BASE_URL}/chat/completions",
                headers={
                    "Authorization": f"Bearer {OPENAI_API_KEY}",
                    "Content-Type": "application/json",
                },
                json=body,
            )
        if resp.status_code >= 400:
            logger.warning("classify HTTP %s: %s", resp.status_code, resp.text[:200])
            return heuristic_classify(text)
        content = (
            (((resp.json().get("choices") or [{}])[0].get("message") or {}).get("content"))
            or "{}"
        )
        data = json.loads(content)
        intent = str(data.get("intent") or "unknown")
        if intent not in INTENTS:
            intent = "unknown"
        return ExtractedIntent(
            intent=intent,
            sku=data.get("sku"),
            query=data.get("query"),
            order_id=data.get("order_id"),
            order_number=data.get("order_number"),
            customer_id=data.get("customer_id"),
            customer_name=data.get("customer_name"),
            items_json=data.get("items_json"),
            needs_clarify=bool(data.get("needs_clarify")),
            clarify_question=data.get("clarify_question"),
            escalate_hermes=bool(data.get("escalate_hermes")),
            confidence=float(data.get("confidence") or 0),
        )
    except Exception as e:  # noqa: BLE001
        logger.warning("classify failed: %s", e)
        return heuristic_classify(text)


def heuristic_classify(text: str) -> ExtractedIntent:
    t = (text or "").strip().lower()
    if re.search(r"\bconfirm(?:ar)?\s+pedido\b", t):
        return ExtractedIntent(intent="confirm_write", confidence=0.9)
    if re.search(r"\b(avisame|avisáme|recordame|recordáme)\b", t) and re.search(
        r"\b(minuto|hora|las\s+\d)", t
    ):
        return ExtractedIntent(intent="schedule_message", confidence=0.85)
    if re.search(r"\b(ayuda|help|qué podés|que podes|menu)\b", t):
        return ExtractedIntent(intent="help", confidence=0.8)
    if re.search(r"\b(armame|redact|borrador|mail|email|mensaje para)\b", t):
        return ExtractedIntent(intent="draft_message", escalate_hermes=True, confidence=0.75)
    if re.search(r"\b(competencia|mercado|tendencia|market)\b", t) and re.search(
        r"\b(analista|brief|investig|competidor)\b", t
    ):
        return ExtractedIntent(
            intent="market_brief", query=text.strip(), escalate_hermes=True, confidence=0.8
        )
    if re.search(r"\b(iva|monotributo|iibb|afip|arca|impuesto|contab)\b", t):
        return ExtractedIntent(intent="accounting_ref", query=text.strip(), confidence=0.8)
    if re.search(r"\b(legal|contrato|laboral|ley\b|jur[ií]dic)\b", t):
        return ExtractedIntent(intent="legal_ref", query=text.strip(), confidence=0.8)
    if re.search(r"\b(investig|buscá en (la )?web|google)\b", t):
        return ExtractedIntent(intent="public_research", escalate_hermes=True, confidence=0.7)
    if re.search(r"\b(crear|cargá|carga)\s+(un\s+)?pedido\b", t):
        return ExtractedIntent(intent="create_order", needs_clarify=True, confidence=0.7)
    if re.search(r"\b(pedido|orden|order)\b", t) and re.search(
        r"\b(estado|dónde|donde|tracking|número|numero|#)\b", t
    ):
        return ExtractedIntent(intent="order_status", confidence=0.7)
    if re.search(r"\b(precio|stock|sku|cuánto sale|cuanto sale|tienen|hay)\b", t):
        return ExtractedIntent(intent="product_lookup", query=text.strip(), confidence=0.65)
    return ExtractedIntent(intent="unknown", confidence=0.2)
