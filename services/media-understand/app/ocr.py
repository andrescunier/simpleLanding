"""OCR local con Tesseract (sin LLM)."""
from __future__ import annotations

import logging
import os
from typing import Any

logger = logging.getLogger("media_understand.ocr")

# spa+eng suele estar en imágenes slim con tesseract-ocr-spa
_LANG = os.getenv("TESSERACT_LANG", "spa+eng")
_CMD = os.getenv("TESSERACT_CMD", "").strip()


def ocr_image(image_bytes: bytes, *, lang: str | None = None) -> dict[str, Any]:
    """
    Corre Tesseract sobre bytes PNG/JPEG.
    Si Tesseract no está instalado, ok=False sin lanzar.
    """
    try:
        import pytesseract
        from PIL import Image
        import io
    except ImportError as exc:
        return {"ok": False, "text": "", "error": f"deps: {exc}", "confidence": 0.0}

    if _CMD:
        pytesseract.pytesseract.tesseract_cmd = _CMD

    try:
        img = Image.open(io.BytesIO(image_bytes))
        config = "--psm 6"
        data = pytesseract.image_to_data(
            img, lang=lang or _LANG, config=config, output_type=pytesseract.Output.DICT
        )
        words: list[str] = []
        confs: list[float] = []
        for text, conf in zip(data.get("text") or [], data.get("conf") or []):
            t = str(text or "").strip()
            try:
                c = float(conf)
            except (TypeError, ValueError):
                c = -1.0
            if not t or c < 0:
                continue
            words.append(t)
            confs.append(c)
        text = " ".join(words).strip()
        # Fallback plain string if data empty
        if not text:
            text = str(pytesseract.image_to_string(img, lang=lang or _LANG, config=config) or "").strip()
        avg = (sum(confs) / len(confs) / 100.0) if confs else (0.35 if text else 0.0)
        return {
            "ok": bool(text),
            "text": text,
            "confidence": round(min(1.0, max(0.0, avg)), 3),
            "word_count": len(words),
            "error": None,
        }
    except Exception as exc:  # noqa: BLE001
        logger.warning("tesseract failed: %s", exc)
        return {"ok": False, "text": "", "error": str(exc)[:200], "confidence": 0.0}
