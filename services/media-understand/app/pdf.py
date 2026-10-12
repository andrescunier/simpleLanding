"""Texto de PDF: capa nativa (pypdf) y raster + OCR (pypdfium2)."""
from __future__ import annotations

import io
import logging
import re
from typing import Any

logger = logging.getLogger("media_understand.pdf")

MAX_PAGES_TEXT = 8
MAX_PAGES_RENDER = 4
MIN_LAYER_CHARS = 60


def is_pdf(raw: bytes, mime: str = "", filename: str = "") -> bool:
    if (raw or b"").lstrip()[:5] == b"%PDF-":
        return True
    mime = (mime or "").lower()
    name = (filename or "").lower()
    return "pdf" in mime or name.endswith(".pdf")


def has_amounts(text: str) -> bool:
    return bool(re.search(r"\$\s*\d|\d+[.,]\d{2}|\d{3,}", text or ""))


def extract_text_layer(raw: bytes, *, max_pages: int = MAX_PAGES_TEXT) -> str:
    try:
        from pypdf import PdfReader
    except ImportError as exc:
        logger.warning("pypdf missing: %s", exc)
        return ""
    try:
        reader = PdfReader(io.BytesIO(raw))
        if getattr(reader, "is_encrypted", False):
            try:
                reader.decrypt("")
            except Exception:  # noqa: BLE001
                logger.warning("pdf encrypted")
                return ""
        parts: list[str] = []
        for page in list(reader.pages)[: max(1, max_pages)]:
            t = (page.extract_text() or "").strip()
            if t:
                parts.append(t)
        return "\n\n".join(parts).strip()
    except Exception as exc:  # noqa: BLE001
        logger.warning("pdf text layer failed: %s", exc)
        return ""


def render_pages(raw: bytes, *, max_pages: int = MAX_PAGES_RENDER, scale: float = 2.0) -> list[bytes]:
    try:
        import pypdfium2 as pdfium
    except ImportError as exc:
        logger.warning("pypdfium2 missing: %s", exc)
        return []
    out: list[bytes] = []
    pdf = None
    try:
        pdf = pdfium.PdfDocument(raw)
        n = min(len(pdf), max(1, max_pages))
        for i in range(n):
            page = pdf[i]
            bitmap = page.render(scale=scale)
            pil = bitmap.to_pil()
            buf = io.BytesIO()
            pil.convert("RGB").save(buf, format="PNG")
            out.append(buf.getvalue())
            try:
                bitmap.close()
            except Exception:  # noqa: BLE001
                pass
            try:
                page.close()
            except Exception:  # noqa: BLE001
                pass
    except Exception as exc:  # noqa: BLE001
        logger.warning("pdf render failed: %s", exc)
    finally:
        if pdf is not None:
            try:
                pdf.close()
            except Exception:  # noqa: BLE001
                pass
    return out


def ocr_pages(pages_png: list[bytes]) -> dict[str, Any]:
    from . import ocr

    chunks: list[str] = []
    confs: list[float] = []
    for png in pages_png:
        result = ocr.ocr_image(png)
        t = str(result.get("text") or "").strip()
        if t:
            chunks.append(t)
        try:
            confs.append(float(result.get("confidence") or 0))
        except (TypeError, ValueError):
            pass
    text = "\n\n".join(chunks).strip()
    avg = (sum(confs) / len(confs)) if confs else 0.0
    return {"ok": bool(text), "text": text, "confidence": round(avg, 3)}
