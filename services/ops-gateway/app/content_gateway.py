"""Client for simpleCreadorContenido Agent Gateway (content crew :8787)."""
from __future__ import annotations

import logging
import os
from typing import Any, Optional

import httpx

logger = logging.getLogger("ops_gateway.content_gateway")

CONTENT_GATEWAY_BASE = os.getenv(
    "CONTENT_GATEWAY_BASE",
    "http://host.docker.internal:8787",
).rstrip("/")
CONTENT_GATEWAY_KEY = os.getenv("CONTENT_GATEWAY_KEY", "").strip()
CONTENT_GATEWAY_TIMEOUT = float(os.getenv("CONTENT_GATEWAY_TIMEOUT", "30"))

# Simple account slug → Drive/content tenant_id
DEFAULT_TENANT_MAP = {
    "lachacrahotelspa": "LACHACRA",
    "la-chacra": "LACHACRA",
    "lachacra": "LACHACRA",
    "bou": "BOU",
    "bou-redes": "BOU",
}


def configured() -> bool:
    return bool(CONTENT_GATEWAY_BASE and CONTENT_GATEWAY_KEY)


def _headers() -> dict[str, str]:
    return {"X-API-Key": CONTENT_GATEWAY_KEY, "Content-Type": "application/json"}


async def health() -> dict[str, Any]:
    async with httpx.AsyncClient(timeout=CONTENT_GATEWAY_TIMEOUT) as client:
        r = await client.get(f"{CONTENT_GATEWAY_BASE}/health")
        r.raise_for_status()
        return r.json()


async def list_crew() -> list[dict[str, Any]]:
    async with httpx.AsyncClient(timeout=CONTENT_GATEWAY_TIMEOUT) as client:
        r = await client.get(f"{CONTENT_GATEWAY_BASE}/v1/crew", headers=_headers())
        r.raise_for_status()
        return list((r.json() or {}).get("crew") or [])


async def list_tenants() -> list[Any]:
    async with httpx.AsyncClient(timeout=CONTENT_GATEWAY_TIMEOUT) as client:
        r = await client.get(f"{CONTENT_GATEWAY_BASE}/v1/tenants", headers=_headers())
        r.raise_for_status()
        return list((r.json() or {}).get("tenants") or [])


async def get_tenant(tenant_id: str) -> dict[str, Any]:
    async with httpx.AsyncClient(timeout=CONTENT_GATEWAY_TIMEOUT) as client:
        r = await client.get(
            f"{CONTENT_GATEWAY_BASE}/v1/tenants/{tenant_id}",
            headers=_headers(),
        )
        if r.status_code == 404:
            return {}
        r.raise_for_status()
        return r.json()


async def run_agent(
    agent: str,
    *,
    tenant_id: str,
    message: str,
    async_mode: bool = True,
) -> dict[str, Any]:
    async with httpx.AsyncClient(timeout=CONTENT_GATEWAY_TIMEOUT) as client:
        r = await client.post(
            f"{CONTENT_GATEWAY_BASE}/v1/agents/{agent}/run",
            headers=_headers(),
            json={
                "tenant_id": tenant_id,
                "message": message,
                "async": async_mode,
            },
        )
        if r.status_code >= 400:
            detail = r.text[:300]
            raise RuntimeError(f"content-gateway {r.status_code}: {detail}")
        return r.json()


async def get_job(job_id: str) -> dict[str, Any]:
    async with httpx.AsyncClient(timeout=CONTENT_GATEWAY_TIMEOUT) as client:
        r = await client.get(
            f"{CONTENT_GATEWAY_BASE}/v1/jobs/{job_id}",
            headers=_headers(),
        )
        if r.status_code == 404:
            return {}
        r.raise_for_status()
        return r.json()


def resolve_content_tenant(
    account_slug: Optional[str],
    *,
    agent_config: Optional[dict[str, Any]] = None,
    explicit: Optional[str] = None,
) -> Optional[str]:
    if explicit:
        return explicit.strip().upper()
    cfg = agent_config or {}
    for key in ("content_tenant_id", "tenant_id", "drive_tenant"):
        v = cfg.get(key)
        if v:
            return str(v).strip().upper()
    if account_slug:
        mapped = DEFAULT_TENANT_MAP.get(account_slug.lower().strip())
        if mapped:
            return mapped
        # slug that looks like a drive folder
        s = account_slug.strip().upper().replace(" ", "")
        if s in {"BOU", "LACHACRA", "CAFE-AURORA", "CAFE_AURORA"}:
            return s.replace("_", "-")
    return None
