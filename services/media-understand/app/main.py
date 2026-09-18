"""Media understand API: Evolution media -> Whisper / Vision -> text."""
from __future__ import annotations

import base64
import os
import re
from typing import Any, Optional

import httpx
from fastapi import Depends, FastAPI, Header, HTTPException
from pydantic import BaseModel, Field

APP_NAME = "media-understand"
VERSION = "0.1.0"

EVOLUTION_BASE_URL = os.getenv("EVOLUTION_BASE_URL", "http://evolution-api:8080").rstrip("/")
EVOLUTION_API_KEY = os.getenv("EVOLUTION_API_KEY", "").strip()
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "").strip()
MEDIA_API_TOKEN = os.getenv("MEDIA_API_TOKEN", "").strip()
OPENAI_BASE_URL = os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1").rstrip("/")
REQUEST_TIMEOUT = float(os.getenv("REQUEST_TIMEOUT_SECONDS", "120"))

app = FastAPI(title=APP_NAME, version=VERSION)


class UnderstandRequest(BaseModel):
    instance: str = Field(..., min_length=1, description="Evolution instance name")
    key: Optional[dict[str, Any]] = None
    raw_message: Optional[dict[str, Any]] = None
    # Evolution shape: {"key": {...}, "message": {...}}
    message: Optional[dict[str, Any]] = None
    # Optional direct media (skips Evolution download; useful for tests / local inject)
    base64: Optional[str] = None
    mimetype: Optional[str] = None

    model_config = {"extra": "ignore"}


class UnderstandResponse(BaseModel):
    ok: bool
    kind: str
    text: str
    mimetype: Optional[str] = None
    model: Optional[str] = None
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
    user_text = "¿Qué se ve en esta imagen?"
    if caption:
        user_text += f" Caption del usuario: {caption}"
    body = {
        "model": os.getenv("VISION_MODEL", "gpt-4o-mini"),
        "temperature": 0.2,
        "max_tokens": 400,
        "messages": [
            {
                "role": "system",
                "content": (
                    "Describí la imagen en español, breve y concreto, útil para un asistente "
                    "de gestión/operaciones. Máximo 3 oraciones."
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
            detail=f"Vision failed ({resp.status_code}): {resp.text[:400]}",
        )
    payload = resp.json()
    text = str(
        (((payload.get("choices") or [{}])[0].get("message") or {}).get("content")) or ""
    ).strip()
    if not text:
        raise HTTPException(status_code=502, detail="Vision returned empty text")
    return text


@app.get("/health")
async def health() -> dict[str, Any]:
    return {
        "status": "ok",
        "service": APP_NAME,
        "version": VERSION,
        "evolution_configured": bool(EVOLUTION_API_KEY),
        "openai_configured": bool(OPENAI_API_KEY),
        "auth_required": bool(MEDIA_API_TOKEN),
    }


@app.post("/v1/media/understand", response_model=UnderstandResponse)
async def understand(
    req: UnderstandRequest,
    _: None = Depends(require_auth),
) -> UnderstandResponse:
    key = req.key
    raw_message = req.raw_message
    # Support Evolution-shaped body: {"key":..., "message":{audioMessage|imageMessage...}}
    if req.message and isinstance(req.message, dict):
        if "key" in req.message and "message" in req.message:
            key = req.message.get("key") or key
            raw_message = req.message.get("message") or raw_message
        elif any(k in req.message for k in ("audioMessage", "pttMessage", "imageMessage", "videoMessage")):
            raw_message = raw_message or req.message

    if not raw_message or not isinstance(raw_message, dict):
        raise HTTPException(status_code=400, detail="Missing raw message payload")
    if not req.base64 and (not key or not isinstance(key, dict)):
        raise HTTPException(status_code=400, detail="Missing message key")

    kind = _detect_kind(raw_message)
    if kind not in {"audio", "image"}:
        return UnderstandResponse(
            ok=False,
            kind=kind,
            text="",
            error=f"Unsupported media kind: {kind}",
        )

    if req.base64:
        b64 = re.sub(r"^data:[^;]+;base64,", "", str(req.base64))
        try:
            raw = base64.b64decode(b64)
        except Exception as exc:  # noqa: BLE001
            raise HTTPException(status_code=400, detail=f"Invalid base64: {exc}") from exc
        mime = str(req.mimetype or ("audio/ogg" if kind == "audio" else "image/jpeg"))
    else:
        media = await evolution_get_base64(req.instance, key, raw_message)
        raw = base64.b64decode(media["base64"])
        mime = str(media.get("mimetype") or ("audio/ogg" if kind == "audio" else "image/jpeg"))

    if kind == "audio":
        text = await whisper_transcribe(raw, mime)
        return UnderstandResponse(
            ok=True,
            kind="audio",
            text=f"[Audio transcripto] {text}",
            mimetype=mime,
            model="whisper-1",
        )

    caption = str(
        (raw_message.get("imageMessage") or {}).get("caption")
        or (raw_message.get("videoMessage") or {}).get("caption")
        or ""
    ).strip()
    description = await vision_describe(raw, mime, caption=caption)
    text = f"[Imagen] {description}"
    if caption:
        text += f"\n(Caption: {caption})"
    return UnderstandResponse(
        ok=True,
        kind="image",
        text=text,
        mimetype=mime,
        model=os.getenv("VISION_MODEL", "gpt-4o-mini"),
    )
