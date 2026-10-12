"""PDF mínimo con texto Helvetica — sin reportlab."""
from __future__ import annotations

from app.pdf import extract_text_layer, has_amounts, is_pdf


def _pdf_with_text(line: str) -> bytes:
    def esc(s: str) -> str:
        return s.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")

    content = f"BT /F1 12 Tf 72 720 Td ({esc(line)}) Tj ET\n"
    objects = [
        "1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n",
        "2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj\n",
        "3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj\n",
        f"4 0 obj<</Length {len(content.encode('latin-1'))}>>stream\n{content}endstream\nendobj\n",
        "5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\n",
    ]
    header = b"%PDF-1.4\n"
    body = b""
    offsets: list[int] = []
    pos = len(header)
    for obj in objects:
        offsets.append(pos)
        chunk = obj.encode("latin-1")
        body += chunk
        pos += len(chunk)
    xref = "xref\n0 6\n0000000000 65535 f \n" + "".join(f"{off:010d} 00000 n \n" for off in offsets)
    trailer = f"trailer<</Size 6/Root 1 0 R>>\nstartxref\n{pos}\n%%EOF\n"
    return header + body + xref.encode("latin-1") + trailer.encode("latin-1")


def test_is_pdf_magic_and_name():
    raw = _pdf_with_text("hola")
    assert is_pdf(raw)
    assert is_pdf(b"not a pdf", mime="application/pdf")
    assert is_pdf(b"not a pdf", filename="presupuesto.pdf")
    assert not is_pdf(b"\xff\xd8\xff", mime="image/jpeg", filename="foto.jpg")


def test_extract_text_layer_reads_quote_line():
    raw = _pdf_with_text("10 bolsas cemento portland 1850")
    text = extract_text_layer(raw)
    assert "cemento" in text.lower()
    assert has_amounts(text)


def test_has_amounts():
    assert has_amounts("Cemento $1.850")
    assert has_amounts("total 1850")
    assert not has_amounts("hola equipo")
