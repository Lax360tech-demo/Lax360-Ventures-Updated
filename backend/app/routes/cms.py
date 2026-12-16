from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException, Response, status
from pydantic import BaseModel, Field, TypeAdapter, ValidationError

from ..db import get_all_cms_state, set_cms_state
from .auth import require_admin

router = APIRouter(prefix="/api/cms", tags=["CMS"])

PUBLIC_CMS_KEYS = ("featured_demos", "products", "categories", "homepage")
ALLOWED_CMS_KEYS = (*PUBLIC_CMS_KEYS, "activity_logs")


class FeaturedDemoItem(BaseModel):
    id: str = Field(min_length=1, max_length=120)
    name: str = Field(min_length=1, max_length=160)
    category: str = Field(min_length=1, max_length=120)
    shortDescription: str = Field(min_length=1, max_length=1000)
    demoUrl: str = Field(min_length=1, max_length=500)
    imageUrl: Optional[str] = Field(default="", max_length=1000)
    accentColor: Optional[str] = Field(default="#1B4332", max_length=32)
    previewType: Optional[str] = Field(default="corporate", max_length=40)
    highlights: list[str] = Field(default_factory=list)


class HomepageContent(BaseModel):
    heroBadge: Optional[str] = Field(default="", max_length=200)
    heroHeading: str = Field(min_length=1, max_length=300)
    heroSubtitle: str = Field(min_length=1, max_length=1200)
    heroQuote: Optional[str] = Field(default="", max_length=500)
    heroPrimaryCta: str = Field(min_length=1, max_length=100)
    heroPrimaryCtaUrl: Optional[str] = Field(default="/products", max_length=300)
    heroSecondaryCta: str = Field(min_length=1, max_length=100)
    heroSecondaryCtaUrl: Optional[str] = Field(default="/request-demo", max_length=300)
    aboutHeading: str = Field(min_length=1, max_length=300)
    aboutBody: str = Field(min_length=1, max_length=2000)
    liveWebTitle: Optional[str] = Field(default="", max_length=300)
    liveWebDescription: Optional[str] = Field(default="", max_length=1000)
    servicesTitle: Optional[str] = Field(default="", max_length=300)
    servicesDescription: Optional[str] = Field(default="", max_length=1000)
    finalCtaBadge: Optional[str] = Field(default="", max_length=200)
    finalCtaTitle: Optional[str] = Field(default="", max_length=300)
    finalCtaDescription: Optional[str] = Field(default="", max_length=1000)


class CmsStateUpdateIn(BaseModel):
    value: Any


_DEMO_LIST_ADAPTER = TypeAdapter(list[FeaturedDemoItem])


def _validate_cms_payload(key: str, value: Any) -> Any:
    try:
        if key == "featured_demos":
            demos = _DEMO_LIST_ADAPTER.validate_python(value)
            for item in demos:
                url = item.demoUrl.strip()
                if not (
                    url.startswith("/live-demo/")
                    or url.startswith("https://")
                    or url.startswith("http://")
                ):
                    raise HTTPException(
                        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                        detail=f"Invalid demoUrl for '{item.name}': must start with /live-demo/, https://, or http://",
                    )
            return [item.model_dump() for item in demos]
        if key == "homepage":
            hp = HomepageContent.model_validate(value)
            return hp.model_dump()
    except ValidationError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Invalid {key} payload: {exc.errors()[0].get('msg', 'validation failed')}",
        )
    return value


@router.get("/state")
def get_public_cms_state(response: Response):
    """Return all public CMS overrides (demos, products, categories, homepage)."""
    response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
    all_state = get_all_cms_state()
    return {key: all_state[key] for key in PUBLIC_CMS_KEYS if key in all_state}


@router.get("/logs")
def get_cms_logs(response: Response, _admin: dict = Depends(require_admin)):
    """Return admin CMS activity logs."""
    response.headers["Cache-Control"] = "no-store"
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
    validated_value = _validate_cms_payload(key, payload.value)
    set_cms_state(key, validated_value)
    return {"status": "ok", "key": key, "value": validated_value}
