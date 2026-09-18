"""Request/response contracts for ops-gateway."""
from __future__ import annotations

from typing import Any, Literal, Optional

from pydantic import BaseModel, Field

Tier = Literal["1", "2", "3"]


class Fact(BaseModel):
    source: str = "erp"
    kind: str = "unknown"
    sku: Optional[str] = None
    name: Optional[str] = None
    price: Optional[float] = None
    stock: Optional[float] = None
    order_id: Optional[str] = None
    order_number: Optional[str] = None
    status: Optional[str] = None
    raw: Optional[dict[str, Any]] = None


class PendingWrite(BaseModel):
    action: str
    confirmation_token: str
    summary: str
    payload: dict[str, Any]


class TurnRequest(BaseModel):
    bot: str = Field(default="augusto", min_length=1)
    account_id: Optional[str] = None
    account_slug: Optional[str] = None
    phone: str = Field(default="unknown")
    session_id: Optional[str] = None
    text: str = ""
    media_text: Optional[str] = None
    evolution_instance: Optional[str] = None
    reply_jid: Optional[str] = None
    push_name: Optional[str] = None
    # whatsapp (Evolution) | dashboard (HTTP only)
    channel: str = "whatsapp"
    # ANDI PHONE staff hub (allowlist). DIGITALDOS Augusto legacy leaves this false.
    hub: bool = False
    is_group: bool = False
    group_jid: Optional[str] = None
    default_agent: Optional[str] = None
    # Destinatario explícito (chip del dash). Equivale a mencionar al actor en el texto:
    # responde SOLO esa voz. None/"" = mesa completa salvo mención en el texto.
    target_agent: Optional[str] = None
    user_id: Optional[str] = None
    # When true, force Hermes even if Tier1 matches (debug)
    force_hermes: bool = False

    model_config = {"extra": "ignore"}


class MesaReply(BaseModel):
    actor_id: str
    display: str
    text: str = ""
    media: str = "none"  # none | audio | image
    audio_b64: Optional[str] = None
    image_b64: Optional[str] = None
    caption: Optional[str] = None


class TurnResponse(BaseModel):
    ok: bool = True
    tier: Tier
    intent: str
    reply_text: str
    facts_used: list[Fact] = Field(default_factory=list)
    pending_write: Optional[PendingWrite] = None
    escalated_to_hermes: bool = False
    hermes_prompt: Optional[str] = None
    hermes_session_id: Optional[str] = None
    selected_account_id: Optional[str] = None
    selected_account_slug: Optional[str] = None
    user_type: Optional[str] = None
    person_id: Optional[str] = None
    display_name: Optional[str] = None
    active_agent: Optional[str] = None
    silent: bool = False
    replies: list[MesaReply] = Field(default_factory=list)
    trace_id: str
    error: Optional[str] = None


class PhoneAccountRequest(BaseModel):
    phone: str
    account_id: str
    account_slug: Optional[str] = None
    label: Optional[str] = None
    is_active: bool = True

    model_config = {"extra": "ignore"}


class ConfirmRequest(BaseModel):
    bot: str = "augusto"
    phone: str
    confirmation_token: str = Field(min_length=2, max_length=16)
    session_id: Optional[str] = None

    model_config = {"extra": "ignore"}


class ConfirmResponse(BaseModel):
    ok: bool
    reply_text: str
    facts_used: list[Fact] = Field(default_factory=list)
    trace_id: str
    error: Optional[str] = None


class NotifyTextRequest(BaseModel):
    number: str
    text: str
    instance: Optional[str] = None

    model_config = {"extra": "ignore"}
