"""Typed ERP facade over MCP — sole source of business facts."""
from __future__ import annotations

import logging
import re
from typing import Any, Optional

from .mcp_client import McpError, get_mcp
from .models import Fact

logger = logging.getLogger("ops_gateway.erp")


def _as_list(payload: Any) -> list[dict[str, Any]]:
    if payload is None:
        return []
    if isinstance(payload, list):
        return [x for x in payload if isinstance(x, dict)]
    if isinstance(payload, dict):
        for key in ("items", "products", "orders", "data", "results"):
            val = payload.get(key)
            if isinstance(val, list):
                return [x for x in val if isinstance(x, dict)]
        # single object
        if any(k in payload for k in ("id", "sku", "order_number", "name")):
            return [payload]
    return []


def _num(v: Any) -> Optional[float]:
    if v is None or v == "":
        return None
    try:
        return float(v)
    except (TypeError, ValueError):
        return None


def product_to_fact(p: dict[str, Any]) -> Fact:
    sku = str(p.get("sku") or p.get("code") or p.get("product_sku") or "").strip() or None
    name = str(p.get("name") or p.get("title") or p.get("product_name") or "").strip() or None
    price = None
    for candidate in (p.get("price"), p.get("unit_price"), p.get("sale_price")):
        price = _num(candidate)
        if price is not None:
            break
    if price is None and isinstance(p.get("pricing"), dict):
        price = _num(p["pricing"].get("price"))
    stock = _num(
        p.get("stock")
        or p.get("qty_available")
        or p.get("quantity")
        or p.get("on_hand")
    )
    return Fact(
        source="erp",
        kind="product",
        sku=sku,
        name=name,
        price=price,
        stock=stock,
        raw={"id": p.get("id"), "sku": sku},
    )


def order_to_fact(o: dict[str, Any]) -> Fact:
    return Fact(
        source="erp",
        kind="order",
        order_id=str(o.get("id") or "") or None,
        order_number=str(o.get("order_number") or o.get("number") or "") or None,
        status=str(o.get("status") or o.get("state") or "") or None,
        name=str(o.get("customer_name") or (o.get("customer") or {}).get("name") or "") or None,
        raw={"id": o.get("id"), "order_number": o.get("order_number") or o.get("number")},
    )


class ErpFacade:
    def __init__(self, account_id: str) -> None:
        self.account_id = account_id
        self.mcp = get_mcp()

    async def search_products(self, query: str, limit: int = 8) -> list[Fact]:
        q = (query or "").strip()
        if not q:
            return []
        try:
            payload = await self.mcp.call_tool(
                "search_products",
                {"account_id": self.account_id, "query": q, "limit": limit},
            )
        except McpError as e:
            logger.warning("search_products failed: %s", e)
            raise
        return [product_to_fact(p) for p in _as_list(payload)]

    async def lookup_sku(self, sku: str) -> list[Fact]:
        sku = (sku or "").strip()
        facts = await self.search_products(sku, limit=10)
        exact = [f for f in facts if (f.sku or "").lower() == sku.lower()]
        return exact or facts

    async def search_orders(
        self,
        *,
        order_number: Optional[str] = None,
        customer_name: Optional[str] = None,
        limit: int = 5,
    ) -> list[Fact]:
        args: dict[str, Any] = {"account_id": self.account_id, "limit": limit}
        if order_number:
            args["order_number"] = order_number
        if customer_name:
            args["customer_name"] = customer_name
        try:
            payload = await self.mcp.call_tool("search_orders", args)
        except McpError as e:
            logger.warning("search_orders failed: %s", e)
            raise
        return [order_to_fact(o) for o in _as_list(payload)]

    async def get_order(self, order_id: str) -> Optional[Fact]:
        try:
            payload = await self.mcp.call_tool(
                "get_order_detail",
                {"account_id": self.account_id, "order_id": order_id},
            )
        except McpError as e:
            logger.warning("get_order_detail failed: %s", e)
            raise
        items = _as_list(payload)
        if items:
            return order_to_fact(items[0])
        if isinstance(payload, dict):
            return order_to_fact(payload)
        return None

    async def search_customers(self, query: str, limit: int = 8) -> list[Fact]:
        q = (query or "").strip()
        if not q:
            return []
        try:
            payload = await self.mcp.call_tool(
                "search_customers",
                {"account_id": self.account_id, "query": q, "limit": limit},
            )
        except McpError as e:
            logger.warning("search_customers failed: %s", e)
            raise
        facts: list[Fact] = []
        for c in _as_list(payload):
            facts.append(
                Fact(
                    source="erp",
                    kind="customer",
                    name=str(c.get("name") or c.get("customer_name") or "").strip() or None,
                    raw={"id": c.get("id"), "cuit": c.get("cuit") or c.get("tax_id")},
                )
            )
        return facts

    async def pending_payments_summary(self) -> Fact:
        try:
            payload = await self.mcp.call_tool(
                "get_pending_payments_summary",
                {"account_id": self.account_id},
            )
        except McpError as e:
            logger.warning("get_pending_payments_summary failed: %s", e)
            raise
        if isinstance(payload, dict):
            return Fact(source="erp", kind="payments_summary", raw=payload)
        return Fact(source="erp", kind="payments_summary", raw={"result": payload})

    async def create_sales_order(
        self,
        *,
        customer_id: str,
        items_json: str,
        currency: str = "USD",
        notes: Optional[str] = None,
    ) -> Fact:
        args: dict[str, Any] = {
            "account_id": self.account_id,
            "customer_id": customer_id,
            "items": items_json,
            "currency": currency,
        }
        if notes:
            args["notes"] = notes
        payload = await self.mcp.call_tool("create_sales_order", args)
        # verify
        order_id = None
        if isinstance(payload, dict):
            order_id = str(payload.get("id") or payload.get("order_id") or "") or None
            fact = order_to_fact(payload)
        else:
            fact = Fact(source="erp", kind="order", raw={"result": payload})
        if order_id:
            verified = await self.get_order(order_id)
            if verified:
                return verified
        return fact


_SKU_RE = re.compile(r"\b([A-Z0-9][A-Z0-9._-]{2,31})\b", re.I)
_ORDER_RE = re.compile(
    r"(?:pedido|orden|order)\s*(?:n(?:umero|úmero|ro)?\.?\s*)?#?\s*([A-Za-z0-9-]{3,36})",
    re.I,
)


def extract_sku_candidates(text: str) -> list[str]:
    # Prefer explicit "SKU xxx"
    explicit = re.findall(r"\bsku[:\s]+([A-Za-z0-9._-]{2,32})\b", text or "", flags=re.I)
    if explicit:
        return [explicit[0]]
    # Avoid common words
    stop = {
        "precio",
        "stock",
        "pedido",
        "orden",
        "cuanto",
        "cuánto",
        "sale",
        "tiene",
        "quiero",
        "mandame",
        "mandá",
        "manda",
        "hola",
        "gracias",
        "producto",
        "ayuda",
        "confirmar",
        "crear",
        "cliente",
    }
    out = []
    for m in _SKU_RE.findall(text or ""):
        if m.lower() in stop:
            continue
        if m.isalpha() and len(m) < 4:
            continue
        out.append(m)
    return out[:5]


def extract_order_number(text: str) -> Optional[str]:
    m = _ORDER_RE.search(text or "")
    if m:
        return m.group(1)
    m2 = re.search(r"\b#([A-Za-z0-9-]{3,36})\b", text or "")
    return m2.group(1) if m2 else None
