"""Tests unitarios del guess de producto (sin Tesseract)."""
from app.product_hints import guess_product, format_product_text


def test_guess_brand_price_ean():
    ocr = "ALMOST\nPeace Out Deck\n$45.000\n7798123456789"
    p = guess_product(ocr, caption="cargame este articulo", ocr_confidence=0.7)
    assert p["brand"] == "Almost"
    assert p["price_visible"] == 45000.0
    assert p["sku_barcode"] == "7798123456789"
    assert p["name_guess"]
    assert p["confidence"] >= 0.55
    text = format_product_text(p, caption="cargame este articulo")
    assert "Almost" in text
    assert "CV+OCR" in text


def test_low_confidence_empty():
    p = guess_product("", caption="hola", ocr_confidence=0.0)
    assert p["confidence"] < 0.55
    assert not p["name_guess"]
