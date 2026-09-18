"""Bearer auth for ops-gateway."""
from __future__ import annotations

import os
from typing import Optional

from fastapi import Header, HTTPException

OPS_API_TOKEN = os.getenv("OPS_API_TOKEN", "").strip()


def require_auth(authorization: Optional[str] = Header(default=None)) -> None:
    if not OPS_API_TOKEN:
        return
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Missing bearer token")
    token = authorization.split(" ", 1)[1].strip()
    if token != OPS_API_TOKEN:
        raise HTTPException(status_code=401, detail="Invalid bearer token")
