"""Heurísticas de producto a partir de OCR (sin LLM)."""
from __future__ import annotations

import re
import unicodedata
from typing import Any, Optional


# Miles: solo punto o espacio (NO newline — evita $45.000\n779… como un solo token).
_PRICE_RE = re.compile(
    r"(?:\$|ars|usd|u\$s|€)[ \t]*([0-9]{1,3}(?:[.][0-9]{3})*(?:[.,][0-9]{1,2})?|"
    r"[0-9]+(?:[.,][0-9]{1,2})?)"
    r"|(?<!\d)([0-9]{1,3}(?:[.][0-9]{3})+[.,][0-9]{2})(?!\d)",
    re.I,
)
_EAN_RE = re.compile(r"(?<!\d)(\d{8}|\d{12,14})(?!\d)")
_SKU_RE = re.compile(r"\b([A-Z]{1,5}[-_/]?[A-Z0-9]{2,12})\b")
_SIZE_RE = re.compile(
    r"\b(?:talle|size|sz)\s*[:.]?\s*(xxl|xl|l|m|s|xs|\d{1,2}(?:\.\d)?)\b"
    r"|\b(\d{2,3})\s*(?:mm|cm)\b",
    re.I,
)

# Marcas frecuentes en skate / retail AR (ampliable por env más adelante)
_BRANDS = (
    "almost", "baker", "blind", "creature", "deathwish", "element", "enigma",
    "fisher", "flip", "girl", "independent", "plan b", "primitive", "real",
    "santa cruz", "spitfire", "thunder", "toy machine", "vans", "nike", "adidas",
    "converse", "supreme", "thrasher", "warpla", "dgk", "chocolate", "antihero",
    "anti-hero", "zero", "welcome", "creature", "bones", "mob", "grizzly",
)


def _fold(s: str) -> str:
    raw = unicodedata.normalize("NFKD", s or "")
    raw = "".join(c for c in raw if not unicodedata.combining(c))
    return raw.lower()


def _parse_price(raw: str) -> Optional[float]:
    if not raw or any(c in raw for c in "\n\r\t"):
        return None
    s = raw.replace(" ", "").replace(".", "").replace(",", ".")
    try:
        v = float(s)
    except ValueError:
        return None
    if v <= 0 or v > 50_000_000:
        return None
    return v


def guess_product(ocr_text: str, *, caption: str = "", ocr_confidence: float = 0.0) -> dict[str, Any]:
    text = (ocr_text or "").strip()
    cap = (caption or "").strip()
    blob = f"{text}\n{cap}".strip()
    folded = _fold(blob)

    brand = None
    for b in _BRANDS:
        if b in folded:
            brand = b.title() if " " not in b else " ".join(w.capitalize() for w in b.split())
            break

    price_visible = None
    for m in _PRICE_RE.finditer(blob):
        cand = m.group(1) or m.group(2)
        if not cand:
            continue
        price_visible = _parse_price(cand)
        if price_visible is not None:
            break

    sku_barcode = None
    # Buscar EAN por línea (evitar pegar precio+código: $45.000 + 779…).
    eans: list[str] = []
    for ln in (text or "").splitlines():
        eans.extend(_EAN_RE.findall(ln.replace(" ", "")))
    if not eans:
        eans = _EAN_RE.findall(re.sub(r"[^\d]", " ", text))
    if eans:
        # Prefer 13-digit EAN
        eans_sorted = sorted(set(eans), key=lambda x: (len(x) != 13, -len(x)))
        sku_barcode = eans_sorted[0]
    else:
        for m in _SKU_RE.finditer(text.upper()):
            token = m.group(1)
            if token.lower() in {"size", "talle", "pack", "http", "https"}:
                continue
            if any(ch.isdigit() for ch in token):
                sku_barcode = token
                break

    size = None
    sm = _SIZE_RE.search(blob)
    if sm:
        size = (sm.group(1) or sm.group(2) or "").strip()

    # name_guess: brand + primeras líneas OCR útiles
    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
    if not lines and text:
        lines = [text[:80]]
    name_bits: list[str] = []
    if brand:
        name_bits.append(brand)
    for ln in lines[:4]:
        low = _fold(ln)
        if brand and brand.lower() in low and len(ln) < len(brand) + 3:
            continue
        if re.fullmatch(r"[\d\s.,$]+", ln):
            continue
        if len(ln) < 2:
            continue
        name_bits.append(ln[:48])
        if len(name_bits) >= 3:
            break
    name_guess = " ".join(dict.fromkeys(name_bits)).strip()[:120] or None

    # Confidence: OCR base + boosts
    conf = float(ocr_confidence or 0.0)
    if name_guess:
        conf += 0.15
    if brand:
        conf += 0.2
    if sku_barcode:
        conf += 0.2
    if price_visible is not None:
        conf += 0.15
    if size:
        conf += 0.05
    if len(text) >= 20:
        conf += 0.1
    conf = round(min(1.0, conf), 3)

    return {
        "name_guess": name_guess,
        "brand": brand,
        "sku_barcode": sku_barcode,
        "price_visible": price_visible,
        "size": size,
        "ocr_text": text[:12000],
        "confidence": conf,
    }


def format_product_text(product: dict[str, Any], *, caption: str = "") -> str:
    lines = ["[Imagen · CV+OCR]"]
    if product.get("name_guess"):
        lines.append(f"• Nombre: {product['name_guess']}")
    if product.get("brand"):
        lines.append(f"• Marca: {product['brand']}")
    if product.get("sku_barcode"):
        lines.append(f"• Código: {product['sku_barcode']}")
    if product.get("price_visible") is not None:
        lines.append(f"• Precio visible: {product['price_visible']}")
    if product.get("size"):
        lines.append(f"• Talle/medida: {product['size']}")
    ocr = str(product.get("ocr_text") or "").strip()
    if ocr:
        lines.append(f"• OCR: {ocr[:4000]}")
    lines.append(f"• Confianza: {product.get('confidence', 0)}")
    if caption:
        lines.append(f"(Caption: {caption})")
    return "\n".join(lines)
