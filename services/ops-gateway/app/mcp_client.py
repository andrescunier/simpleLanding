"""Minimal MCP JSON-RPC client (streamable HTTP / JSON)."""
from __future__ import annotations

import json
import logging
import os
from typing import Any, Optional

import httpx

logger = logging.getLogger("ops_gateway.mcp")

MCP_URL = os.getenv("MCP_URL", "https://mcp.cumar.com.ar/mcp").rstrip("/")
MCP_API_KEY = os.getenv("MCP_API_KEY", "").strip()
MCP_TIMEOUT = float(os.getenv("MCP_TIMEOUT_SECONDS", "45"))


class McpError(RuntimeError):
    pass


def _parse_body(text: str) -> dict[str, Any]:
    text = (text or "").strip()
    if not text:
        return {}
    if "data:" in text:
        lines = [ln[5:].strip() for ln in text.splitlines() if ln.startswith("data:")]
        text = lines[-1] if lines else text
    return json.loads(text)


class McpClient:
    def __init__(self) -> None:
        self._session_id: Optional[str] = None
        self._initialized = False

    @property
    def configured(self) -> bool:
        return bool(MCP_API_KEY)

    async def _rpc(self, method: str, params: Optional[dict[str, Any]] = None) -> dict[str, Any]:
        if not MCP_API_KEY:
            raise McpError("MCP_API_KEY not configured")
        headers = {
            "Authorization": f"Bearer {MCP_API_KEY}",
            "Content-Type": "application/json",
            "Accept": "application/json, text/event-stream",
        }
        if self._session_id:
            headers["Mcp-Session-Id"] = self._session_id
        payload = {"jsonrpc": "2.0", "id": 1, "method": method, "params": params or {}}
        async with httpx.AsyncClient(timeout=MCP_TIMEOUT) as client:
            resp = await client.post(MCP_URL, headers=headers, json=payload)
        sid = resp.headers.get("mcp-session-id") or resp.headers.get("Mcp-Session-Id")
        if sid:
            self._session_id = sid
        if resp.status_code >= 400:
            raise McpError(f"MCP HTTP {resp.status_code}: {resp.text[:300]}")
        # notifications may return empty
        if method.startswith("notifications/"):
            return {}
        data = _parse_body(resp.text)
        if "error" in data:
            raise McpError(str(data["error"])[:500])
        return data

    async def ensure_session(self) -> None:
        if self._initialized and self._session_id:
            return
        await self._rpc(
            "initialize",
            {
                "protocolVersion": "2024-11-05",
                "capabilities": {},
                "clientInfo": {"name": "ops-gateway", "version": "0.1.0"},
            },
        )
        try:
            await self._rpc("notifications/initialized", {})
        except Exception:  # noqa: BLE001
            pass
        self._initialized = True

    async def call_tool(self, name: str, arguments: dict[str, Any]) -> Any:
        await self.ensure_session()
        data = await self._rpc("tools/call", {"name": name, "arguments": arguments})
        result = data.get("result") or {}
        if result.get("isError"):
            raise McpError(f"tool {name} error: {str(result)[:400]}")
        # Prefer structuredContent
        structured = result.get("structuredContent")
        if isinstance(structured, dict) and "result" in structured:
            raw = structured["result"]
            if isinstance(raw, str):
                try:
                    return json.loads(raw)
                except json.JSONDecodeError:
                    return raw
            return raw
        content = result.get("content") or []
        texts = [c.get("text") for c in content if isinstance(c, dict) and c.get("type") == "text"]
        if not texts:
            return result
        blob = texts[0]
        try:
            return json.loads(blob)
        except (TypeError, json.JSONDecodeError):
            return blob


_client: Optional[McpClient] = None


def get_mcp() -> McpClient:
    global _client
    if _client is None:
        _client = McpClient()
    return _client
