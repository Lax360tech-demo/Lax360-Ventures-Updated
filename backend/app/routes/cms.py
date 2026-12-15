from typing import Any

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel

from ..db import get_all_cms_state, set_cms_state
from .auth import require_admin

router = APIRouter(prefix="/api/cms", tags=["CMS"])

PUBLIC_CMS_KEYS = ("featured_demos", "products", "categories", "homepage")
ALLOWED_CMS_KEYS = (*PUBLIC_CMS_KEYS, "activity_logs")


class CmsStateUpdateIn(BaseModel):
    value: Any


@router.get("/state")
def get_public_cms_state():
    """Return all public CMS overrides (demos, products, categories, homepage)."""
    all_state = get_all_cms_state()
    return {key: all_state[key] for key in PUBLIC_CMS_KEYS if key in all_state}


@router.get("/logs")
def get_cms_logs(_admin: dict = Depends(require_admin)):
    """Return admin CMS activity logs."""
    all_state = get_all_cms_state()
    return {"logs": all_state.get("activity_logs", [])}


@router.put("/state/{key}")
def update_cms_state(
    key: str,
    payload: CmsStateUpdateIn,
    _admin: dict = Depends(require_admin),
):
    """Persist a CMS section update from an authenticated admin."""
    if key not in ALLOWED_CMS_KEYS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid CMS key '{key}'.",
        )
    set_cms_state(key, payload.value)
    return {"status": "ok", "key": key}
