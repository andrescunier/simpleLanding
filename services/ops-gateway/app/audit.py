"""SQLite audit log for ops turns."""
from __future__ import annotations

import json
import os
import sqlite3
import threading
import time
from pathlib import Path
from typing import Any, Optional

DB_PATH = Path(os.getenv("OPS_AUDIT_DB", "/data/ops_turns.db"))


class AuditLog:
    def __init__(self, path: Path = DB_PATH) -> None:
        self.path = path
        self._lock = threading.Lock()
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self._init()

    def _conn(self) -> sqlite3.Connection:
        conn = sqlite3.connect(str(self.path))
        conn.row_factory = sqlite3.Row
        return conn

    def _init(self) -> None:
        with self._lock, self._conn() as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS ops_turns (
                  id INTEGER PRIMARY KEY AUTOINCREMENT,
                  trace_id TEXT NOT NULL,
                  bot TEXT,
                  phone TEXT,
                  intent TEXT,
                  tier TEXT,
                  escalated INTEGER,
                  facts_json TEXT,
                  reply_text TEXT,
                  error TEXT,
                  latency_ms INTEGER,
                  created_at REAL
                )
                """
            )
            conn.commit()

    def write(
        self,
        *,
        trace_id: str,
        bot: str,
        phone: str,
        intent: str,
        tier: str,
        escalated: bool,
        facts: list[Any],
        reply_text: str,
        error: Optional[str],
        latency_ms: int,
    ) -> None:
        facts_json = json.dumps(
            [f.model_dump() if hasattr(f, "model_dump") else f for f in facts],
            ensure_ascii=False,
        )
        with self._lock, self._conn() as conn:
            conn.execute(
                """
                INSERT INTO ops_turns
                (trace_id, bot, phone, intent, tier, escalated, facts_json, reply_text, error, latency_ms, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    trace_id,
                    bot,
                    phone,
                    intent,
                    tier,
                    1 if escalated else 0,
                    facts_json,
                    reply_text[:4000],
                    (error or "")[:500] or None,
                    latency_ms,
                    time.time(),
                ),
            )
            conn.commit()

    def stats(self) -> dict[str, Any]:
        with self._lock, self._conn() as conn:
            rows = conn.execute(
                "SELECT tier, COUNT(*) AS c FROM ops_turns GROUP BY tier"
            ).fetchall()
            total = conn.execute("SELECT COUNT(*) FROM ops_turns").fetchone()[0]
        by_tier = {str(r["tier"]): int(r["c"]) for r in rows}
        return {"total": total, "by_tier": by_tier}


AUDIT = AuditLog()
