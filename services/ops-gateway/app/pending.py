"""In-memory pending writes keyed by bot+phone+token."""
from __future__ import annotations

import secrets
import threading
import time
from dataclasses import dataclass, field
from typing import Any, Optional


@dataclass
class PendingEntry:
    bot: str
    phone: str
    action: str
    token: str
    summary: str
    payload: dict[str, Any]
    created_at: float = field(default_factory=time.time)
    expires_at: float = 0.0


class PendingStore:
    def __init__(self, ttl_seconds: int = 900) -> None:
        self.ttl = ttl_seconds
        self._lock = threading.Lock()
        self._by_token: dict[str, PendingEntry] = {}

    def _purge(self) -> None:
        now = time.time()
        dead = [k for k, v in self._by_token.items() if v.expires_at < now]
        for k in dead:
            self._by_token.pop(k, None)

    def create(
        self,
        *,
        bot: str,
        phone: str,
        action: str,
        summary: str,
        payload: dict[str, Any],
    ) -> PendingEntry:
        token = secrets.token_hex(2).upper()  # 4 hex chars
        entry = PendingEntry(
            bot=bot,
            phone=phone,
            action=action,
            token=token,
            summary=summary,
            payload=payload,
            expires_at=time.time() + self.ttl,
        )
        with self._lock:
            self._purge()
            # one pending per phone
            for k, v in list(self._by_token.items()):
                if v.bot == bot and v.phone == phone:
                    self._by_token.pop(k, None)
            self._by_token[f"{bot}:{phone}:{token}"] = entry
        return entry

    def pop(self, *, bot: str, phone: str, token: str) -> Optional[PendingEntry]:
        key = f"{bot}:{phone}:{token.upper()}"
        with self._lock:
            self._purge()
            entry = self._by_token.pop(key, None)
            if entry:
                return entry
            # allow token-only match for same phone
            for k, v in list(self._by_token.items()):
                if v.bot == bot and v.phone == phone and v.token.upper() == token.upper():
                    return self._by_token.pop(k)
        return None


STORE = PendingStore()
