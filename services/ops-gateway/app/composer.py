"""Reply composer with hard anti-hallucination: only emit ERP facts."""
from __future__ import annotations

from typing import Optional

from .models import Fact


def _money(v: Optional[float]) -> str:
    if v is None:
        return "s/d"
    if abs(v - round(v)) < 1e-9:
        return f"{int(round(v))}"
    return f"{v:.2f}"


def format_products(facts: list[Fact], *, query: str) -> str:
    products = [f for f in facts if f.kind == "product"]
    if not products:
        return (
            f"No encuentro «{query}» en el ERP.\n"
            "No puedo informar precio ni stock porque no hay match confirmado."
        )
    if len(products) == 1:
        p = products[0]
        lines = [f"*{p.sku or 's/sku'}* — {p.name or 'sin nombre'}"]
        if p.price is not None:
            lines.append(f"Precio: {_money(p.price)}")
        else:
            lines.append("Precio: no viene en la consulta ERP")
        if p.stock is not None:
            lines.append(f"Stock: {_money(p.stock)}")
        else:
            lines.append("Stock: no viene en la consulta ERP")
        return "\n".join(lines)

    lines = [f"Encontré {len(products)} resultados. Decime el SKU exacto:"]
    for p in products[:8]:
        price = _money(p.price) if p.price is not None else "s/d"
        stock = _money(p.stock) if p.stock is not None else "s/d"
        lines.append(f"• {p.sku or '?'} — {p.name or '?'} | precio {price} | stock {stock}")
    return "\n".join(lines)


def format_orders(facts: list[Fact], *, query: str) -> str:
    orders = [f for f in facts if f.kind == "order"]
    if not orders:
        return f"No encontré el pedido «{query}» en el sistema."
    lines = []
    for o in orders[:5]:
        num = o.order_number or o.order_id or "?"
        st = o.status or "s/d"
        cust = o.name or ""
        bit = f"Pedido *{num}* — estado: {st}"
        if cust:
            bit += f" — {cust}"
        lines.append(bit)
    return "\n".join(lines)


def help_text(
    bot_name: str,
    *,
    account_slug: str | None = None,
    active_agent: str | None = None,
    user_type: str | None = None,
    display_name: str | None = None,
    country_label: str | None = None,
    country_code: str | None = None,
) -> str:
    who = f" {display_name}" if display_name else ""
    acct = f"\nCuenta activa: {account_slug}." if account_slug else ""
    agent = f"\nAgente activo: {active_agent}." if active_agent else ""
    ut = f"\nTipo de usuario: {user_type}." if user_type and user_type != "unknown" else ""
    country = ""
    if country_label and country_code:
        country = f"\nPaís de referencia: {country_label} ({country_code})."
    return (
        f"Soy {bot_name.capitalize()} (ops).{who}{acct}{ut}{country}{agent}\n"
        "• Precio/stock por SKU o nombre (dato ERP de tu cuenta)\n"
        "• Clientes y resumen de pagos pendientes\n"
        "• Estado de pedido (# / número)\n"
        "• Crear pedido con confirmación (CONFIRMAR PEDIDO XXXX)\n"
        "• Skills: legal / contable / mercado (usar agente legal|contable|mercado)\n"
        "• Legal/contable por país de la cuenta (IVA, contratos, laboral…)\n"
        "• Mercado: brief con fuentes (competencia, tendencias)\n"
        "• Ficha interlocutor: `mi ficha` / `olvidar ficha` (en grupo: ficha del grupo)\n"
        "• Agentes: «qué agentes tengo» / `usar sofia` / mención `sofia:` para enfocar\n"
        "• Sofía (contenido): armar manual · estado redes · orquesta:/creativa: · CONFIRMAR REDES\n"
        "• En grupos elenco: mesa firmada. Voces extra: Brainiac, Frederick, Maslow, Norma, Ciro, Vera, Eli, Nidia.\n"
        "• Avisos: «avisame en 5 minutos: texto» / CANCELAR AVISO ABCD\n"
        "• Cambiar cuenta si tenés varias vinculadas\n"
        "Nunca invento precios, stock ni normas de otro país."
    )


def format_customers(facts: list[Fact], *, query: str) -> str:
    custs = [f for f in facts if f.kind == "customer"]
    if not custs:
        return f"No encontré clientes para «{query}» en el ERP."
    lines = [f"Clientes ({min(len(custs), 8)}):"]
    for c in custs[:8]:
        lines.append(f"• {c.name or '?'} — id `{c.raw.get('id') if c.raw else '?'}`")
    return "\n".join(lines)


def format_payments_summary(fact: Fact | None) -> str:
    if not fact or not fact.raw:
        return "No pude obtener el resumen de pagos pendientes del ERP."
    raw = fact.raw
    lines = ["Pagos pendientes (ERP):"]
    recv = raw.get("receivables") if isinstance(raw.get("receivables"), list) else None
    if recv:
        for inv in recv[:8]:
            if not isinstance(inv, dict):
                continue
            num = inv.get("invoice_number") or inv.get("number") or "?"
            rem = inv.get("remaining")
            cur = inv.get("currency") or ""
            lines.append(f"• {num} — restante {rem} {cur}".strip())
        if len(recv) > 8:
            lines.append(f"… y {len(recv) - 8} más")
        return "\n".join(lines)
    bits = []
    for key in ("total", "count", "amount", "pending_amount", "pending_count", "summary"):
        if key in raw and raw[key] is not None:
            bits.append(f"{key}: {raw[key]}")
    if bits:
        return "Pagos pendientes (ERP):\n" + "\n".join(f"• {b}" for b in bits)
    import json

    return "Pagos pendientes (ERP):\n" + json.dumps(raw, ensure_ascii=False)[:800]


def erp_error(msg: str = "") -> str:
    base = "No pude confirmar el dato en el sistema."
    if msg:
        return f"{base} ({msg[:120]})"
    return base


def pending_confirm_text(summary: str, token: str) -> str:
    return (
        f"Pendiente de confirmación:\n{summary}\n\n"
        f"Para ejecutar respondé exactamente:\nCONFIRMAR PEDIDO {token}"
    )


def draft_prefix(text: str) -> str:
    t = (text or "").strip()
    if t.lower().startswith("borrador"):
        return t
    return f"Borrador:\n{t}"
