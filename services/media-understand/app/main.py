"""Media understand API: Evolution media -> CV/OCR (determinista) / Whisper / Vision fallback."""
from __future__ import annotations

import base64
import logging
import os
import re
from typing import Any, Optional

import httpx
from fastapi import Depends, FastAPI, Header, HTTPException
from pydantic import BaseModel, Field

from . import cv_pipeline, ocr, pdf, product_hints

logger = logging.getLogger("media_understand")

APP_NAME = "media-understand"
VERSION = "0.3.0"

EVOLUTION_BASE_URL = os.getenv("EVOLUTION_BASE_URL", "http://evolution-api:8080").rstrip("/")
EVOLUTION_API_KEY = os.getenv("EVOLUTION_API_KEY", "").strip()
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "").strip()
MEDIA_API_TOKEN = os.getenv("MEDIA_API_TOKEN", "").strip()
OPENAI_BASE_URL = os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1").rstrip("/")
REQUEST_TIMEOUT = float(os.getenv("REQUEST_TIMEOUT_SECONDS", "120"))
# Umbral: por encima no se llama a Vision LLM
CV_CONFIDENCE_OK = float(os.getenv("CV_CONFIDENCE_OK", "0.55"))
FORCE_VISION = os.getenv("MEDIA_FORCE_VISION", "").strip() in ("1", "true", "yes")

app = FastAPI(title=APP_NAME, version=VERSION)


class UnderstandRequest(BaseModel):
    instance: str = Field(default="local", min_length=1, description="Evolution instance name")
    key: Optional[dict[str, Any]] = None
    raw_message: Optional[dict[str, Any]] = None
    message: Optional[dict[str, Any]] = None
    base64: Optional[str] = None
    mimetype: Optional[str] = None
    caption: Optional[str] = None
    force_vision: bool = False

    model_config = {"extra": "ignore"}


class ProductGuess(BaseModel):
    name_guess: Optional[str] = None
    brand: Optional[str] = None
    sku_barcode: Optional[str] = None
    price_visible: Optional[float] = None
    size: Optional[str] = None
    ocr_text: str = ""
    confidence: float = 0.0


class UnderstandResponse(BaseModel):
    ok: bool
    kind: str
    text: str
    mimetype: Optional[str] = None
    model: Optional[str] = None
    fallback: Optional[str] = None
    product: Optional[ProductGuess] = None
    error: Optional[str] = None


def require_auth(authorization: Optional[str] = Header(default=None)) -> None:
    if not MEDIA_API_TOKEN:
        return
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Missing bearer token")
    token = authorization.split(" ", 1)[1].strip()
    if token != MEDIA_API_TOKEN:
        raise HTTPException(status_code=401, detail="Invalid bearer token")


def _detect_kind(raw_message: dict[str, Any]) -> str:
    if raw_message.get("audioMessage") or raw_message.get("pttMessage"):
        return "audio"
    if raw_message.get("imageMessage"):
        return "image"
    if raw_message.get("videoMessage"):
        return "video"
    if raw_message.get("documentMessage"):
        return "document"
    return "unknown"


def _looks_like_quote_caption(caption: str) -> bool:
    return bool(
        re.search(
            r"presupuesto|cotizaci[oó]n|precios|listado|mejorar|competencia|igualar",
            caption or "",
            re.I,
        )
    )


def _document_meta(raw_message: Optional[dict[str, Any]], req: UnderstandRequest) -> tuple[str, str]:
    doc = (raw_message or {}).get("documentMessage") or {}
    img = (raw_message or {}).get("imageMessage") or {}
    vid = (raw_message or {}).get("videoMessage") or {}
    caption = (req.caption or "").strip() or str(
        doc.get("caption") or img.get("caption") or vid.get("caption") or ""
    ).strip()
    filename = str(doc.get("fileName") or doc.get("title") or "")
    return caption, filename


def _ext_for_mime(mime: str, kind: str) -> str:
    mime = (mime or "").lower()
    if "mpeg" in mime or "mp3" in mime:
        return "mp3"
    if "mp4" in mime:
        return "mp4"
    if "wav" in mime or "wave" in mime:
        return "wav"
    if "ogg" in mime or "opus" in mime:
        return "ogg"
    if kind == "image":
        if "png" in mime:
            return "png"
        if "webp" in mime:
            return "webp"
        return "jpg"
    return "bin"


async def evolution_get_base64(instance: str, key: dict[str, Any], raw_message: dict[str, Any]) -> dict[str, Any]:
    if not EVOLUTION_API_KEY:
        raise HTTPException(status_code=500, detail="EVOLUTION_API_KEY not configured")
    from urllib.parse import quote

    url = f"{EVOLUTION_BASE_URL}/chat/getBase64FromMediaMessage/{quote(instance, safe='')}"
    payload = {"message": {"key": key, "message": raw_message}}
    async with httpx.AsyncClient(timeout=REQUEST_TIMEOUT) as client:
        resp = await client.post(
            url,
            headers={"apikey": EVOLUTION_API_KEY, "Content-Type": "application/json"},
            json=payload,
        )
    if resp.status_code >= 400:
        raise HTTPException(
            status_code=502,
            detail=f"Evolution getBase64 failed ({resp.status_code}): {resp.text[:300]}",
        )
    data = resp.json()
    b64 = str(data.get("base64") or "")
    b64 = re.sub(r"^data:[^;]+;base64,", "", b64)
    if not b64:
        raise HTTPException(status_code=502, detail="Evolution returned empty base64")
    return {
        "base64": b64,
        "mimetype": data.get("mimetype") or data.get("mimeType"),
        "mediaType": data.get("mediaType"),
        "fileName": data.get("fileName"),
    }


async def whisper_transcribe(audio_bytes: bytes, mimetype: str) -> str:
    if not OPENAI_API_KEY:
        raise HTTPException(status_code=500, detail="OPENAI_API_KEY not configured")
    ext = _ext_for_mime(mimetype, "audio")
    filename = f"audio.{ext}"
    files = {"file": (filename, audio_bytes, mimetype or "audio/ogg")}
    data = {"model": "whisper-1", "language": "es"}
    async with httpx.AsyncClient(timeout=REQUEST_TIMEOUT) as client:
        resp = await client.post(
            f"{OPENAI_BASE_URL}/audio/transcriptions",
            headers={"Authorization": f"Bearer {OPENAI_API_KEY}"},
            files=files,
            data=data,
        )
    if resp.status_code >= 400:
        raise HTTPException(
            status_code=502,
            detail=f"Whisper failed ({resp.status_code}): {resp.text[:400]}",
        )
    payload = resp.json()
    text = str(payload.get("text") or "").strip()
    if not text:
        raise HTTPException(status_code=502, detail="Whisper returned empty text")
    return text


async def vision_describe(image_bytes: bytes, mimetype: str, caption: str = "") -> str:
    if not OPENAI_API_KEY:
        raise HTTPException(status_code=500, detail="OPENAI_API_KEY not configured")
    mime = mimetype or "image/jpeg"
    b64 = base64.b64encode(image_bytes).decode("ascii")
    cap = (caption or "").strip()
    productish = bool(
        re.search(
            r"\b(articulo|artículo|producto|sku|carg[aá]|alta|stock|precio|skate|remera|talle)\b",
            cap,
            re.I,
        )
    )
    if productish:
        user_text = (
            "Identificá el producto de la foto para cargarlo en un ERP. "
            "Caption del usuario: " + cap
        )
        system = (
            "Sos un extractor visual de productos para un e-commerce/ERP. "
            "Respondé en español rioplatense, concreto, sin disclaimers. "
            "Incluí si se ve: tipo de producto, marca, modelo/nombre comercial, color, "
            "talle/variante, cantidad de pack, precio etiquetado, SKU/código/barcode, "
            "y cualquier texto legible del packaging. "
            "Si el producto es evidente (ej. deck de skate, remera, gorra), nombralo "
            "con seguridad. Nunca digas que 'no se puede identificar' si hay un objeto claro. "
            "Formato: 4 a 8 líneas cortas con viñetas."
        )
        max_tokens = 700
    else:
        user_text = "¿Qué se ve en esta imagen? Sé concreto: objetos, marcas, textos legibles, precios."
        if cap:
            user_text += f" Caption del usuario: {cap}"
        system = (
            "Describí la imagen en español rioplatense, concreto y útil para operaciones. "
            "Si hay un producto comercial, nombrá marca/modelo/color/talle/precio visibles. "
            "No digas que no se puede identificar si el objeto es claro. Máximo 6 oraciones."
        )
        max_tokens = 500
    body = {
        "model": os.getenv("VISION_MODEL", "gpt-4o-mini"),
        "temperature": 0.1,
        "max_tokens": max_tokens,
        "messages": [
            {"role": "system", "content": system},
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": user_text},
                    {
                        "type": "image_url",
                        "image_url": {"url": f"data:{mime};base64,{b64}"},
                    },
                ],
            },
        ],
    }
    async with httpx.AsyncClient(timeout=REQUEST_TIMEOUT) as client:
        resp = await client.post(
            f"{OPENAI_BASE_URL}/chat/completions",
            headers={
                "Authorization": f"Bearer {OPENAI_API_KEY}",
                "Content-Type": "application/json",
            },
            json=body,
        )
    if resp.status_code >= 400:
        raise HTTPException(
            status_code=502,
            detail=f"Vision failed ({resp.status_code}): {resp.text[:400]}",
        )
    payload = resp.json()
    text = str(
        (((payload.get("choices") or [{}])[0].get("message") or {}).get("content")) or ""
    ).strip()
    if not text:
        raise HTTPException(status_code=502, detail="Vision returned empty text")
    return text


async def vision_read_document(image_bytes: bytes, mimetype: str, caption: str = "") -> str:
    """Transcribe un documento/presupuesto (página rasterizada), no una ficha de producto."""
    if not OPENAI_API_KEY:
        raise HTTPException(status_code=500, detail="OPENAI_API_KEY not configured")
    mime = mimetype or "image/png"
    b64 = base64.b64encode(image_bytes).decode("ascii")
    cap = (caption or "").strip()
    user_text = (
        "Transcribí TODO el texto visible, renglón por renglón. "
        "Si es un presupuesto o listado, cada ítem con producto, cantidad, unidad y precio. "
        "No resumas ni inventes líneas."
    )
    if cap:
        user_text += f" Caption del usuario: {cap}"
    body = {
        "model": os.getenv("VISION_MODEL", "gpt-4o-mini"),
        "temperature": 0.0,
        "max_tokens": 2000,
        "messages": [
            {
                "role": "system",
                "content": (
                    "Sos un OCR de documentos comerciales en español. "
                    "Devolvé solo la transcripción. Si hay tablas, un ítem por línea."
                ),
            },
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": user_text},
                    {
                        "type": "image_url",
                        "image_url": {"url": f"data:{mime};base64,{b64}"},
                    },
                ],
            },
        ],
    }
    async with httpx.AsyncClient(timeout=REQUEST_TIMEOUT) as client:
        resp = await client.post(
            f"{OPENAI_BASE_URL}/chat/completions",
            headers={
                "Authorization": f"Bearer {OPENAI_API_KEY}",
                "Content-Type": "application/json",
            },
            json=body,
        )
    if resp.status_code >= 400:
        raise HTTPException(
            status_code=502,
            detail=f"Vision document failed ({resp.status_code}): {resp.text[:400]}",
        )
    payload = resp.json()
    text = str(
        (((payload.get("choices") or [{}])[0].get("message") or {}).get("content")) or ""
    ).strip()
    if not text:
        raise HTTPException(status_code=502, detail="Vision returned empty text")
    return text


def _pdf_response(text: str, *, mime: str, model: str, caption: str, confidence: float) -> UnderstandResponse:
    blob = (text or "").strip()[:20000]
    product = product_hints.guess_product(blob, caption=caption, ocr_confidence=confidence)
    product["ocr_text"] = blob[:12000]
    return UnderstandResponse(
        ok=bool(blob),
        kind="document",
        text=blob,
        mimetype=mime or "application/pdf",
        model=model,
        product=ProductGuess(**product),
        error=None if blob else "empty pdf text",
    )


async def understand_pdf_bytes(raw: bytes, *, mime: str, caption: str) -> UnderstandResponse:
    layer = pdf.extract_text_layer(raw)
    if len(layer) >= pdf.MIN_LAYER_CHARS and pdf.has_amounts(layer):
        return _pdf_response(layer, mime=mime, model="pdf-text", caption=caption, confidence=0.85)

    pages = pdf.render_pages(raw)
    ocr_result = pdf.ocr_pages(pages) if pages else {"text": "", "confidence": 0.0}
    ocr_text = str(ocr_result.get("text") or "").strip()
    combined = "\n\n".join(p for p in (layer, ocr_text) if p).strip()
    ocr_conf = float(ocr_result.get("confidence") or 0)
    if len(combined) >= 40 and pdf.has_amounts(combined):
        model = "pdf-ocr" if ocr_text else "pdf-text"
        return _pdf_response(
            combined,
            mime=mime,
            model=model,
            caption=caption,
            confidence=max(ocr_conf, 0.55 if layer else 0.0),
        )

    vis_parts: list[str] = []
    if OPENAI_API_KEY and pages:
        for png in pages[:2]:
            try:
                vis_parts.append(await vision_read_document(png, "image/png", caption=caption))
            except Exception as exc:  # noqa: BLE001
                logger.warning("pdf vision page failed: %s", exc)
    vis = "\n\n".join(p for p in vis_parts if p).strip()
    final = "\n\n".join(p for p in (combined, vis) if p).strip()
    if final:
        return _pdf_response(
            final,
            mime=mime,
            model="pdf-vision" if vis else ("pdf-ocr" if ocr_text else "pdf-text"),
            caption=caption,
            confidence=0.7 if vis else max(ocr_conf, 0.4),
        )
    return UnderstandResponse(
        ok=False,
        kind="document",
        text="",
        mimetype=mime or "application/pdf",
        model="pdf",
        error="no text in pdf",
    )


def run_cv_pipeline(image_bytes: bytes, *, caption: str = "") -> dict[str, Any]:
    """CV+OCR determinista. No llama OpenAI."""
    prepared = cv_pipeline.preprocess(image_bytes)
    # Probar binarizado y grayscale; quedarse con el OCR más rico
    best: dict[str, Any] = {"ok": False, "text": "", "confidence": 0.0}
    for key in ("ocr_bytes", "gray_bytes"):
        result = ocr.ocr_image(prepared[key])
        score = (result.get("confidence") or 0) * (1 + min(len(result.get("text") or "") / 200, 1))
        best_score = (best.get("confidence") or 0) * (1 + min(len(best.get("text") or "") / 200, 1))
        if score >= best_score:
            best = result
    product = product_hints.guess_product(
        str(best.get("text") or ""),
        caption=caption,
        ocr_confidence=float(best.get("confidence") or 0),
    )
    text = product_hints.format_product_text(product, caption=caption)
    return {
        "ok": True,
        "text": text,
        "product": product,
        "model": "cv+ocr",
        "fallback": None,
        "ocr_ok": bool(best.get("ok")),
        "ocr_error": best.get("error"),
        "meta": prepared.get("meta"),
    }


def _needs_vision(product: dict[str, Any], *, caption: str, force: bool) -> bool:
    if force or FORCE_VISION:
        return True
    conf = float(product.get("confidence") or 0)
    if conf >= CV_CONFIDENCE_OK and product.get("name_guess"):
        return False
    # Caption pide descripción narrativa aunque OCR haya leído algo
    if re.search(r"\b(describ[ií]|qué\s+ves|que\s+ves|explic[aá]|contame)\b", caption or "", re.I):
        return True
    return conf < CV_CONFIDENCE_OK or not product.get("name_guess")


def _resolve_payload(req: UnderstandRequest) -> tuple[Optional[dict], Optional[dict], bytes, str, str]:
    """Returns key, raw_message, raw_bytes, mime, kind — or raises."""
    key = req.key
    raw_message = req.raw_message
    if req.message and isinstance(req.message, dict):
        if "key" in req.message and "message" in req.message:
            key = req.message.get("key") or key
            raw_message = req.message.get("message") or raw_message
        elif any(k in req.message for k in ("audioMessage", "pttMessage", "imageMessage", "videoMessage")):
            raw_message = raw_message or req.message

    if req.base64:
        b64 = re.sub(r"^data:[^;]+;base64,", "", str(req.base64))
        try:
            raw = base64.b64decode(b64)
        except Exception as exc:  # noqa: BLE001
            raise HTTPException(status_code=400, detail=f"Invalid base64: {exc}") from exc
        kind = "image"
        if raw_message and isinstance(raw_message, dict):
            kind = _detect_kind(raw_message) if _detect_kind(raw_message) != "unknown" else "image"
        mime = str(req.mimetype or ("audio/ogg" if kind == "audio" else "image/jpeg"))
        return key, raw_message if isinstance(raw_message, dict) else {"imageMessage": {}}, raw, mime, kind

    if not raw_message or not isinstance(raw_message, dict):
        raise HTTPException(status_code=400, detail="Missing raw message payload")
    if not key or not isinstance(key, dict):
        raise HTTPException(status_code=400, detail="Missing message key")
    kind = _detect_kind(raw_message)
    return key, raw_message, b"", "", kind


@app.get("/health")
async def health() -> dict[str, Any]:
    tesseract_ok = False
    try:
        import pytesseract

        pytesseract.get_tesseract_version()
        tesseract_ok = True
    except Exception:  # noqa: BLE001
        tesseract_ok = False
    return {
        "status": "ok",
        "service": APP_NAME,
        "version": VERSION,
        "evolution_configured": bool(EVOLUTION_API_KEY),
        "openai_configured": bool(OPENAI_API_KEY),
        "auth_required": bool(MEDIA_API_TOKEN),
        "tesseract": tesseract_ok,
        "cv_confidence_ok": CV_CONFIDENCE_OK,
    }


@app.post("/v1/media/cv", response_model=UnderstandResponse)
async def media_cv(
    req: UnderstandRequest,
    _: None = Depends(require_auth),
) -> UnderstandResponse:
    """Solo pipeline local CV+OCR (sin OpenAI)."""
    key, raw_message, raw, mime, kind = _resolve_payload(req)
    if kind == "audio":
        return UnderstandResponse(ok=False, kind="audio", text="", error="cv endpoint is image-only")
    if not raw:
        media = await evolution_get_base64(req.instance, key or {}, raw_message or {})
        raw = base64.b64decode(media["base64"])
        mime = str(media.get("mimetype") or "image/jpeg")
    caption = (req.caption or "").strip()
    if not caption and raw_message:
        caption = str(
            (raw_message.get("imageMessage") or {}).get("caption")
            or (raw_message.get("videoMessage") or {}).get("caption")
            or ""
        ).strip()
    try:
        result = run_cv_pipeline(raw, caption=caption)
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(status_code=500, detail=f"CV pipeline failed: {exc}") from exc
    product = ProductGuess(**result["product"])
    return UnderstandResponse(
        ok=True,
        kind="image",
        text=result["text"],
        mimetype=mime,
        model="cv+ocr",
        fallback=None,
        product=product,
    )


@app.post("/v1/media/understand", response_model=UnderstandResponse)
async def understand(
    req: UnderstandRequest,
    _: None = Depends(require_auth),
) -> UnderstandResponse:
    key, raw_message, raw, mime, kind = _resolve_payload(req)
    caption, filename = _document_meta(raw_message if isinstance(raw_message, dict) else {}, req)

    if kind not in {"audio", "image", "document"} and not req.base64:
        return UnderstandResponse(
            ok=False,
            kind=kind,
            text="",
            error=f"Unsupported media kind: {kind}",
        )

    if not raw:
        media = await evolution_get_base64(req.instance, key or {}, raw_message or {})
        raw = base64.b64decode(media["base64"])
        mime = str(
            media.get("mimetype")
            or req.mimetype
            or ("audio/ogg" if kind == "audio" else "application/pdf" if kind == "document" else "image/jpeg")
        )
        filename = filename or str(media.get("fileName") or "")
        if kind == "unknown":
            kind = "document" if pdf.is_pdf(raw, mime, filename) else "image"

    if kind == "audio":
        text = await whisper_transcribe(raw, mime)
        return UnderstandResponse(
            ok=True,
            kind="audio",
            text=f"[Audio transcripto] {text}",
            mimetype=mime,
            model="whisper-1",
        )

    if kind == "document" or pdf.is_pdf(raw, mime, filename):
        if pdf.is_pdf(raw, mime, filename):
            logger.info("pdf understand bytes=%s file=%s", len(raw or b""), filename[:80])
            return await understand_pdf_bytes(raw, mime=mime or "application/pdf", caption=caption)
        if (mime or "").lower().startswith("image/"):
            kind = "image"
        else:
            return UnderstandResponse(
                ok=False,
                kind="document",
                text="",
                mimetype=mime,
                error=f"Unsupported document type: {mime or filename or 'unknown'}",
            )

    if not caption and raw_message:
        caption = str(
            (raw_message.get("imageMessage") or {}).get("caption")
            or (raw_message.get("videoMessage") or {}).get("caption")
            or ""
        ).strip()

    # 1) Determinista CV+OCR
    try:
        cv_result = run_cv_pipeline(raw, caption=caption)
    except Exception as exc:  # noqa: BLE001
        cv_result = {
            "ok": False,
            "text": "",
            "product": product_hints.guess_product("", caption=caption, ocr_confidence=0),
            "model": "cv+ocr",
            "fallback": None,
            "ocr_error": str(exc)[:200],
        }

    product_dict = cv_result.get("product") or {}
    quoteish = _looks_like_quote_caption(caption)
    ocr_blob = str(product_dict.get("ocr_text") or "").strip()
    if quoteish and ocr_blob and pdf.has_amounts(ocr_blob):
        product_dict = dict(product_dict)
        product_dict["ocr_text"] = ocr_blob[:12000]
        return UnderstandResponse(
            ok=True,
            kind="image",
            text=ocr_blob[:20000],
            mimetype=mime,
            model="cv+ocr",
            product=ProductGuess(**product_dict),
        )
    use_vision = _needs_vision(product_dict, caption=caption, force=bool(req.force_vision) or quoteish)

    if not use_vision:
        return UnderstandResponse(
            ok=True,
            kind="image",
            text=cv_result["text"],
            mimetype=mime,
            model="cv+ocr",
            fallback=None,
            product=ProductGuess(**product_dict),
        )

    # 2) Fallback LLM Vision
    if not OPENAI_API_KEY:
        # Sin OpenAI: devolver lo que haya del CV aunque sea pobre
        return UnderstandResponse(
            ok=True,
            kind="image",
            text=cv_result.get("text") or "[Imagen] Sin OCR ni Vision disponibles.",
            mimetype=mime,
            model="cv+ocr",
            fallback=None,
            product=ProductGuess(**product_dict),
            error=cv_result.get("ocr_error"),
        )

    vision_fn = vision_read_document if quoteish else vision_describe
    vision_mime = mime if (mime or "").lower().startswith("image/") else "image/jpeg"
    description = await vision_fn(raw, vision_mime, caption=caption)
    if quoteish:
        blob = "\n".join(p for p in (ocr_blob, description) if p).strip()
        product_dict = dict(product_dict)
        product_dict["ocr_text"] = blob[:12000]
        product_dict["confidence"] = max(float(product_dict.get("confidence") or 0), 0.6)
        return UnderstandResponse(
            ok=True,
            kind="image",
            text=blob[:20000],
            mimetype=mime,
            model=os.getenv("VISION_MODEL", "gpt-4o-mini"),
            fallback="vision",
            product=ProductGuess(**product_dict),
        )
    text = f"[Imagen · Vision]\n{description}"
    if caption:
        text += f"\n(Caption: {caption})"
    # Fusionar: si Vision aportó texto, subir confidence mínima para el hub
    if not product_dict.get("name_guess") and description:
        first = description.strip().split("\n")[0].lstrip("•- ").strip()[:120]
        product_dict = dict(product_dict)
        product_dict["name_guess"] = first or product_dict.get("name_guess")
        product_dict["confidence"] = max(float(product_dict.get("confidence") or 0), 0.6)
        product_dict["ocr_text"] = (
            (product_dict.get("ocr_text") or "") + ("\n" + description if description else "")
        ).strip()[:12000]
    return UnderstandResponse(
        ok=True,
        kind="image",
        text=text,
        mimetype=mime,
        model=os.getenv("VISION_MODEL", "gpt-4o-mini"),
        fallback="vision",
        product=ProductGuess(**product_dict),
    )
