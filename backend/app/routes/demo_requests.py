from datetime import datetime, timezone
from pathlib import Path
import json
import random
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel

from ..core.rate_limit import enforce_rate_limit
from .auth import get_current_user, require_admin

router = APIRouter(prefix="/api", tags=["Requests"])

DATA_DIR = Path(__file__).resolve().parents[2] / "data"
DEMO_REQUESTS_FILE = DATA_DIR / "demo_requests.json"
CONTACT_ENQUIRIES_FILE = DATA_DIR / "contact_enquiries.json"


def _read_json(path: Path) -> list[dict]:
    if not path.exists():
        return []
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return []


def _write_json(path: Path, items: list[dict]) -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(items, indent=2), encoding="utf-8")


class DemoRequestIn(BaseModel):
    fullName: str
    email: str
    mobile: str
    companyName: str
    selectedProduct: str
    businessType: str
    preferredDate: str
    preferredContactMethod: str
    message: str
    authenticatedUserId: Optional[str] = None
    consentAccepted: bool = True
    policyVersion: str = "2026-12-18"


class StatusUpdateIn(BaseModel):
    status: str


class ContactEnquiryIn(BaseModel):
    fullName: str
    email: str
    phone: Optional[str] = ""
    company: Optional[str] = ""
    subject: str
    message: str
    consentAccepted: bool = True
    policyVersion: str = "2026-12-18"


@router.get("/demo-requests")
def list_demo_requests(_admin: dict = Depends(require_admin)):
    return _read_json(DEMO_REQUESTS_FILE)


@router.post("/demo-requests", status_code=201)
def create_demo_request(payload: DemoRequestIn, current_user: dict = Depends(get_current_user)):
    items = _read_json(DEMO_REQUESTS_FILE)
    data = payload.model_dump()
    data["authenticatedUserId"] = current_user["id"]
    record = {
        "referenceId": f"LX-DEMO-{random.randint(100000, 999999)}",
        "submittedAt": datetime.now(timezone.utc).isoformat(),
        "status": "Pending",
        **data,
    }
    items.insert(0, record)
    _write_json(DEMO_REQUESTS_FILE, items)
    return record


@router.patch("/demo-requests/{reference_id}/status")
def update_demo_request_status(
    reference_id: str,
    body: StatusUpdateIn,
    _admin: dict = Depends(require_admin),
):
    items = _read_json(DEMO_REQUESTS_FILE)
    for item in items:
        if item.get("referenceId") == reference_id:
            item["status"] = body.status
            _write_json(DEMO_REQUESTS_FILE, items)
            return item
    raise HTTPException(status_code=404, detail="Demo request not found")


@router.delete("/demo-requests/{reference_id}")
def delete_demo_request(reference_id: str, _admin: dict = Depends(require_admin)):
    items = _read_json(DEMO_REQUESTS_FILE)
    updated = [item for item in items if item.get("referenceId") != reference_id]
    if len(updated) == len(items):
        raise HTTPException(status_code=404, detail="Demo request not found")
    _write_json(DEMO_REQUESTS_FILE, updated)
    return {"deleted": reference_id}


@router.get("/contact")
def list_contact_enquiries(_admin: dict = Depends(require_admin)):
    return _read_json(CONTACT_ENQUIRIES_FILE)


@router.post("/contact", status_code=201)
def create_contact_enquiry(payload: ContactEnquiryIn, request: Request):
    enforce_rate_limit(request, bucket_name="contact_enquiry", max_requests=15, window_seconds=300)
    items = _read_json(CONTACT_ENQUIRIES_FILE)
    record = {
        "referenceId": f"LX-ENQ-{random.randint(100000, 999999)}",
        "submittedAt": datetime.now(timezone.utc).isoformat(),
        **payload.model_dump(),
    }
    items.insert(0, record)
    _write_json(CONTACT_ENQUIRIES_FILE, items)
    return record
