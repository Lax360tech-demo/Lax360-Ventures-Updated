from datetime import datetime, timezone
import json
from typing import Literal, Optional
import uuid

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from pydantic import BaseModel, Field

from ..core.config import COOKIE_SAMESITE, COOKIE_SECURE
from ..core.rate_limit import enforce_rate_limit
from ..core.security import decode_access_token, verify_password
from ..db import get_session_and_user, get_user_by_id
from ..privacy_db import (
    anonymize_and_deactivate_user,
    create_privacy_grievance,
    create_privacy_request,
    get_compliance_settings,
    list_cookie_consents,
    list_cookie_inventory,
    list_legal_policies,
    list_privacy_acceptances,
    list_privacy_audit_logs,
    list_privacy_grievances,
    list_privacy_requests,
    log_privacy_audit,
    save_cookie_consent,
    save_privacy_acceptance,
)
from .auth import _clear_auth_cookie, _extract_token, get_current_user

router = APIRouter(prefix="/api/privacy", tags=["Privacy & DPDP Compliance"])

POLICY_VERSION = "2026-12-18"
CONSENT_VERSION = "1.0.0"
TERMS_VERSION = "2026-12-18"
CONSENT_COOKIE_NAME = "lax360_cookie_consent"


def get_optional_current_user(request: Request) -> Optional[dict]:
    token = _extract_token(request)
    if not token:
        return None
    try:
        payload = decode_access_token(token)
        user_id = payload.get("sub")
        jti = payload.get("jti")
        if not user_id or not jti:
            return None
        res = get_session_and_user(jti=jti, user_id=user_id)
        if not res:
            return None
        session, user = res
        if session.get("revoked") or not bool(user.get("is_active", True)):
            return None
        expires_at = datetime.fromisoformat(str(session["expires_at"]).replace("Z", "+00:00"))
        if expires_at <= datetime.now(timezone.utc):
            return None
        return user
    except Exception:
        return None


class CookieCategoriesIn(BaseModel):
    necessary: bool = True
    functional: bool = False
    analytics: bool = False
    marketing: bool = False


class ConsentSubmitIn(BaseModel):
    action: Literal["accept_all", "reject_non_essential", "save_preferences"]
    consentId: Optional[str] = Field(default=None, max_length=80)
    categories: CookieCategoriesIn = CookieCategoriesIn()
    source: str = Field(default="banner", max_length=40)


class PolicyAcceptanceIn(BaseModel):
    documentType: str = Field(min_length=2, max_length=60)
    documentVersion: str = Field(default=POLICY_VERSION, max_length=40)
    accepted: bool = True
    acceptanceMethod: str = Field(default="web_notice", max_length=40)


class PrivacyRequestCreateIn(BaseModel):
    requestType: Literal[
        "access",
        "correction",
        "erasure",
        "withdraw_consent",
        "account_deletion",
        "nomination",
    ]
    description: str = Field(min_length=5, max_length=2000)


class GuestPrivacyRequestIn(BaseModel):
    email: str = Field(min_length=3, max_length=254)
    requestType: Literal["access", "correction", "erasure", "withdraw_consent", "nomination"]
    description: str = Field(min_length=10, max_length=2000)
    acceptPrivacyPolicy: bool = False


class GrievanceCreateIn(BaseModel):
    email: Optional[str] = Field(default="", max_length=254)
    category: str = Field(min_length=2, max_length=80)
    priority: Literal["low", "medium", "high", "critical"] = "medium"
    description: str = Field(min_length=10, max_length=2000)


class AccountDeleteIn(BaseModel):
    password: str = Field(min_length=1, max_length=128)
    reason: Optional[str] = Field(default="User requested account deletion", max_length=1000)


@router.get("/config")
def get_privacy_config():
    settings = get_compliance_settings()
    banner_cfg = settings.get("cookie_banner", {})
    return {
        "policyVersion": POLICY_VERSION,
        "consentVersion": CONSENT_VERSION,
        "termsVersion": TERMS_VERSION,
        "banner": banner_cfg,
        "cookies": list_cookie_inventory(),
        "publishedPolicies": [p for p in list_legal_policies() if p.get("status") == "published"],
    }


@router.post("/consent")
def submit_cookie_consent(payload: ConsentSubmitIn, request: Request, response: Response):
    enforce_rate_limit(request, bucket_name="privacy_consent", max_requests=60, window_seconds=60)
    user = get_optional_current_user(request)
    user_id = user["id"] if user else None
    consent_id = (payload.consentId or "").strip() or f"cid_{uuid.uuid4().hex[:16]}"

    if payload.action == "accept_all":
        functional = True
        analytics = True
        marketing = True
        consent_status = "accepted"
    elif payload.action == "reject_non_essential":
        functional = False
        analytics = False
        marketing = False
        consent_status = "rejected"
    else:
        functional = bool(payload.categories.functional)
        analytics = bool(payload.categories.analytics)
        marketing = bool(payload.categories.marketing)
        consent_status = "partial" if (functional or analytics or marketing) else "rejected"

    rec = save_cookie_consent(
        user_id=user_id,
        consent_id=consent_id,
        consent_status=consent_status,
        essential_cookies=True,
        analytics_cookies=analytics,
        functional_cookies=functional,
        marketing_cookies=marketing,
        consent_version=CONSENT_VERSION,
        policy_version=POLICY_VERSION,
        source=payload.source,
    )
    log_privacy_audit(
        actor_user_id=user_id,
        target_user_id=user_id,
        event_type=f"cookie_consent_{consent_status}",
        consent_version=CONSENT_VERSION,
        policy_version=POLICY_VERSION,
        metadata={"source": payload.source},
    )

    if consent_status in ("accepted", "partial"):
        cookie_val = {
            "consentId": consent_id,
            "status": consent_status,
            "categories": {
                "necessary": True,
                "functional": functional,
                "analytics": analytics,
                "marketing": marketing,
            },
            "consentVersion": CONSENT_VERSION,
            "policyVersion": POLICY_VERSION,
            "timestamp": rec["updated_at"],
        }
        response.set_cookie(
            key=CONSENT_COOKIE_NAME,
            value=json.dumps(cookie_val),
            max_age=365 * 24 * 60 * 60,
            httponly=False,
            secure=COOKIE_SECURE,
            samesite=COOKIE_SAMESITE,
            path="/",
        )
        return {**cookie_val, "persisted": True, "shouldPromptNextVisit": False}

    response.delete_cookie(
        key=CONSENT_COOKIE_NAME,
        path="/",
        secure=COOKIE_SECURE,
        samesite=COOKIE_SAMESITE,
    )
    return {
        "consentId": consent_id,
        "status": "rejected",
        "categories": {
            "necessary": True,
            "functional": False,
            "analytics": False,
            "marketing": False,
        },
        "consentVersion": CONSENT_VERSION,
        "policyVersion": POLICY_VERSION,
        "timestamp": rec["updated_at"],
        "persisted": False,
        "shouldPromptNextVisit": True,
    }


@router.post("/consent/withdraw")
def withdraw_cookie_consent(request: Request, response: Response):
    user = get_optional_current_user(request)
    user_id = user["id"] if user else None
    now_iso = datetime.now(timezone.utc).isoformat()
    consent_id = f"cid_{uuid.uuid4().hex[:16]}"

    save_cookie_consent(
        user_id=user_id,
        consent_id=consent_id,
        consent_status="withdrawn",
        essential_cookies=True,
        analytics_cookies=False,
        functional_cookies=False,
        marketing_cookies=False,
        consent_version=CONSENT_VERSION,
        policy_version=POLICY_VERSION,
        source="withdrawal",
        withdrawn_at=now_iso,
    )
    log_privacy_audit(
        actor_user_id=user_id,
        target_user_id=user_id,
        event_type="cookie_consent_withdrawn",
        consent_version=CONSENT_VERSION,
        policy_version=POLICY_VERSION,
    )
    response.delete_cookie(
        key=CONSENT_COOKIE_NAME,
        path="/",
        secure=COOKIE_SECURE,
        samesite=COOKIE_SAMESITE,
    )
    return {
        "status": "withdrawn",
        "categories": {"necessary": True, "functional": False, "analytics": False, "marketing": False},
        "withdrawnAt": now_iso,
        "shouldPromptNextVisit": True,
    }


@router.post("/guest-request", status_code=status.HTTP_201_CREATED)
def submit_guest_privacy_request(payload: GuestPrivacyRequestIn, request: Request):
    enforce_rate_limit(request, bucket_name="guest_privacy_req", max_requests=10, window_seconds=300)
    if not payload.acceptPrivacyPolicy:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Please confirm the Privacy Policy notice before submitting.",
        )
    req = create_privacy_request(
        user_id=None,
        requester_email=payload.email,
        request_type=payload.requestType,
        description=payload.description,
        status_val="identity_verification_pending",
        verification_status="email_verification_pending",
    )
    log_privacy_audit(
        actor_user_id=None,
        target_user_id=None,
        event_type=f"guest_privacy_request_{payload.requestType}",
        policy_version=POLICY_VERSION,
        metadata={"referenceId": req["reference_id"]},
    )
    return {"request": req}


@router.post("/grievances", status_code=status.HTTP_201_CREATED)
def submit_grievance(payload: GrievanceCreateIn, request: Request):
    enforce_rate_limit(request, bucket_name="privacy_grievance", max_requests=10, window_seconds=300)
    user = get_optional_current_user(request)
    email = (user["email"] if user else payload.email or "").strip().lower()
    if not email or "@" not in email:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="A valid email address is required for grievance tracking.",
        )
    grv = create_privacy_grievance(
        user_id=user["id"] if user else None,
        requester_email=email,
        category=payload.category,
        priority=payload.priority,
        description=payload.description,
    )
    log_privacy_audit(
        actor_user_id=user["id"] if user else None,
        target_user_id=user["id"] if user else None,
        event_type="privacy_grievance_submitted",
        policy_version=POLICY_VERSION,
        metadata={"referenceNumber": grv["reference_number"]},
    )
    return {"grievance": grv}


@router.get("/my-data")
def get_my_privacy_data(current_user: dict = Depends(get_current_user)):
    uid = current_user["id"]
    return {
        "policyVersion": POLICY_VERSION,
        "consentVersion": CONSENT_VERSION,
        "termsVersion": TERMS_VERSION,
        "consents": list_cookie_consents(user_id=uid, limit=50),
        "acceptances": list_privacy_acceptances(user_id=uid, limit=50),
        "requests": list_privacy_requests(user_id=uid, limit=50),
        "grievances": list_privacy_grievances(user_id=uid, limit=50),
        "auditLogs": list_privacy_audit_logs(user_id=uid, limit=50),
    }


@router.post("/acceptances", status_code=status.HTTP_201_CREATED)
def record_policy_acceptance(
    payload: PolicyAcceptanceIn,
    current_user: dict = Depends(get_current_user),
):
    uid = current_user["id"]
    rec = save_privacy_acceptance(
        user_id=uid,
        document_type=payload.documentType,
        document_version=payload.documentVersion,
        accepted=payload.accepted,
        acceptance_method=payload.acceptanceMethod,
    )
    log_privacy_audit(
        actor_user_id=uid,
        target_user_id=uid,
        event_type=f"acceptance_{payload.documentType}",
        consent_version=CONSENT_VERSION,
        policy_version=payload.documentVersion,
    )
    return {"acceptance": rec}


@router.post("/requests", status_code=status.HTTP_201_CREATED)
def submit_my_privacy_request(
    payload: PrivacyRequestCreateIn,
    current_user: dict = Depends(get_current_user),
):
    uid = current_user["id"]
    req = create_privacy_request(
        user_id=uid,
        requester_email=current_user["email"],
        request_type=payload.requestType,
        description=payload.description,
    )
    log_privacy_audit(
        actor_user_id=uid,
        target_user_id=uid,
        event_type=f"privacy_request_{payload.requestType}",
        consent_version=CONSENT_VERSION,
        policy_version=POLICY_VERSION,
        metadata={"referenceId": req["reference_id"]},
    )
    return {"request": req}


@router.post("/account/delete")
def delete_my_account(
    payload: AccountDeleteIn,
    response: Response,
    current_user: dict = Depends(get_current_user),
):
    uid = current_user["id"]
    db_user = get_user_by_id(uid)
    if not db_user or not verify_password(payload.password, db_user["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Password verification failed. Account deletion aborted.",
        )

    req = create_privacy_request(
        user_id=uid,
        requester_email=current_user["email"],
        request_type="account_deletion",
        description=payload.reason or "User requested account deletion",
        status_val="completed",
        verification_status="password_verified",
        resolution_details="User identity verified. Eligible PII anonymized, account deactivated, and all active sessions revoked; mandatory audit records retained per legal requirements.",
    )
    anonymize_and_deactivate_user(uid)
    log_privacy_audit(
        actor_user_id=uid,
        target_user_id=uid,
        event_type="account_deleted_anonymized",
        consent_version=CONSENT_VERSION,
        policy_version=POLICY_VERSION,
    )
    _clear_auth_cookie(response)
    return {"ok": True, "request": req}
