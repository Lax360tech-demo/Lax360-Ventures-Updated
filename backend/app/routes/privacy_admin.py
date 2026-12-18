import csv
from datetime import datetime, timezone
import io
import json
from typing import Any, Literal, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from pydantic import BaseModel, Field

from ..privacy_db import (
    ALL_COMPLIANCE_PERMISSIONS,
    create_data_breach,
    get_compliance_settings,
    list_cookie_consents,
    list_cookie_inventory,
    list_data_breaches,
    list_legal_policies,
    list_privacy_acceptances,
    list_privacy_audit_logs,
    list_privacy_grievances,
    list_privacy_requests,
    list_retention_policies,
    log_privacy_audit,
    save_legal_policy,
    set_compliance_setting,
    update_privacy_grievance,
    update_privacy_request,
    update_retention_policy,
    upsert_cookie_item,
)
from .auth import require_admin
from .privacy import CONSENT_VERSION, POLICY_VERSION, TERMS_VERSION

router = APIRouter(prefix="/api/privacy/admin", tags=["Admin Privacy & Compliance"])


def require_permission(perm: str):
    def _dep(admin_user: dict = Depends(require_admin)) -> dict:
        if admin_user.get("role") == "super_admin":
            return admin_user
        perms = admin_user.get("permissions") or []
        # Default admin role retains full compliance access unless restricted permissions list is explicitly assigned
        if not perms or perm in perms:
            return admin_user
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Missing required compliance permission: {perm}",
        )

    return _dep


class LegalPolicyIn(BaseModel):
    id: Optional[str] = None
    slug: str = Field(min_length=2, max_length=80)
    title: str = Field(min_length=2, max_length=180)
    version: str = Field(min_length=1, max_length=40)
    content_json: dict[str, Any] = Field(default_factory=dict)
    status: Literal["draft", "published", "archived"] = "draft"
    effective_date: str = Field(default="", max_length=40)
    requires_reconsent: bool = False


class CookieItemIn(BaseModel):
    id: Optional[str] = None
    name: str = Field(min_length=1, max_length=120)
    category: Literal["necessary", "functional", "analytics", "marketing"]
    provider: str = Field(default="LAX360 First-Party", max_length=120)
    purpose: str = Field(min_length=3, max_length=500)
    duration: str = Field(min_length=1, max_length=80)
    is_active: bool = True


class RequestUpdateIn(BaseModel):
    status: Literal[
        "submitted",
        "identity_verification_pending",
        "under_review",
        "in_progress",
        "completed",
        "rejected",
    ]
    assignedTo: Optional[str] = Field(default=None, max_length=120)
    dueDate: Optional[str] = Field(default=None, max_length=40)
    resolutionDetails: Optional[str] = Field(default=None, max_length=2000)
    internalNotes: Optional[str] = Field(default=None, max_length=2000)


class GrievanceUpdateIn(BaseModel):
    status: Literal["submitted", "under_review", "in_progress", "resolved", "closed"]
    assignedTo: Optional[str] = Field(default=None, max_length=120)
    resolutionDetails: Optional[str] = Field(default=None, max_length=2000)


class RetentionUpdateIn(BaseModel):
    dataCategory: str = Field(min_length=2, max_length=80)
    retentionDays: int = Field(ge=1, le=36500)
    legalBasis: str = Field(default="", max_length=300)


class BreachCreateIn(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    severity: Literal["low", "medium", "high", "critical"] = "medium"
    affected_categories: list[str] = Field(default_factory=list)
    impact_assessment: str = Field(default="", max_length=2000)
    containment_actions: str = Field(default="", max_length=2000)
    remediation_actions: str = Field(default="", max_length=2000)
    notification_required: bool = False


class ComplianceSettingIn(BaseModel):
    key: str = Field(min_length=2, max_length=80)
    value: Any


@router.get("/overview")
def get_compliance_overview(admin_user: dict = Depends(require_permission("view_compliance"))):
    consents = list_cookie_consents(limit=250)
    acceptances = list_privacy_acceptances(limit=250)
    requests = list_privacy_requests(limit=250)
    grievances = list_privacy_grievances(limit=250)
    policies = list_legal_policies()
    cookies = list_cookie_inventory()
    retention = list_retention_policies()
    breaches = list_data_breaches()
    settings = get_compliance_settings()
    audit_logs = list_privacy_audit_logs(limit=250)

    active_consents = sum(1 for c in consents if c.get("consent_status") in ("accepted", "partial"))
    rejected_consents = sum(1 for c in consents if c.get("consent_status") == "rejected")
    withdrawn_consents = sum(1 for c in consents if c.get("consent_status") == "withdrawn")
    pending_requests = sum(
        1
        for r in requests
        if r.get("status") in ("submitted", "identity_verification_pending", "under_review", "in_progress")
    )
    erasure_requests = sum(1 for r in requests if r.get("request_type") == "erasure")
    correction_requests = sum(1 for r in requests if r.get("request_type") == "correction")
    deletion_requests = sum(1 for r in requests if r.get("request_type") == "account_deletion")
    pending_grievances = sum(1 for g in grievances if g.get("status") not in ("resolved", "closed"))

    return {
        "policyVersion": POLICY_VERSION,
        "consentVersion": CONSENT_VERSION,
        "termsVersion": TERMS_VERSION,
        "availablePermissions": ALL_COMPLIANCE_PERMISSIONS,
        "stats": {
            "totalConsents": len(consents),
            "activeConsents": active_consents,
            "rejectedConsents": rejected_consents,
            "withdrawnConsents": withdrawn_consents,
            "pendingRequests": pending_requests,
            "correctionRequests": correction_requests,
            "erasureRequests": erasure_requests,
            "deletionRequests": deletion_requests,
            "pendingGrievances": pending_grievances,
            "publishedPolicies": sum(1 for p in policies if p.get("status") == "published"),
        },
        "consents": consents,
        "acceptances": acceptances,
        "requests": requests,
        "grievances": grievances,
        "policies": policies,
        "cookies": cookies,
        "retention": retention,
        "breaches": breaches,
        "settings": settings,
        "auditLogs": audit_logs,
    }


@router.post("/policies", status_code=status.HTTP_201_CREATED)
def upsert_legal_policy(
    payload: LegalPolicyIn,
    admin_user: dict = Depends(require_permission("manage_policies")),
):
    if payload.status == "published" and admin_user.get("role") != "super_admin":
        perms = admin_user.get("permissions") or []
        if perms and "publish_policies" not in perms:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Publishing legal policies requires publish_policies permission.",
            )
    saved = save_legal_policy(payload.model_dump(), admin_user["id"])
    log_privacy_audit(
        actor_user_id=admin_user["id"],
        target_user_id=None,
        event_type=f"policy_{payload.status}_{payload.slug}",
        policy_version=payload.version,
    )
    return {"policy": saved}


@router.post("/cookies", status_code=status.HTTP_201_CREATED)
def save_cookie_inventory_item(
    payload: CookieItemIn,
    admin_user: dict = Depends(require_permission("manage_cookies")),
):
    saved = upsert_cookie_item(payload.model_dump())
    log_privacy_audit(
        actor_user_id=admin_user["id"],
        target_user_id=None,
        event_type="cookie_inventory_updated",
        policy_version=POLICY_VERSION,
        metadata={"cookie": payload.name, "category": payload.category},
    )
    return {"cookie": saved}


@router.patch("/requests/{request_id}")
def admin_update_request(
    request_id: str,
    payload: RequestUpdateIn,
    admin_user: dict = Depends(require_permission("process_privacy_requests")),
):
    updated = update_privacy_request(
        request_id=request_id,
        status_val=payload.status,
        assigned_to=payload.assignedTo,
        due_date=payload.dueDate,
        resolution_details=payload.resolutionDetails,
        internal_notes=payload.internalNotes,
    )
    if not updated:
        raise HTTPException(status_code=404, detail="Privacy request not found.")
    log_privacy_audit(
        actor_user_id=admin_user["id"],
        target_user_id=updated.get("user_id"),
        event_type=f"admin_request_{payload.status}",
        policy_version=POLICY_VERSION,
        metadata={"requestId": request_id},
    )
    return {"request": updated}


@router.patch("/grievances/{grievance_id}")
def admin_update_grievance(
    grievance_id: str,
    payload: GrievanceUpdateIn,
    admin_user: dict = Depends(require_permission("manage_grievances")),
):
    updated = update_privacy_grievance(
        grievance_id=grievance_id,
        status_val=payload.status,
        assigned_to=payload.assignedTo,
        resolution_details=payload.resolutionDetails,
    )
    if not updated:
        raise HTTPException(status_code=404, detail="Grievance not found.")
    log_privacy_audit(
        actor_user_id=admin_user["id"],
        target_user_id=updated.get("user_id"),
        event_type=f"admin_grievance_{payload.status}",
        policy_version=POLICY_VERSION,
        metadata={"grievanceId": grievance_id},
    )
    return {"grievance": updated}


@router.put("/retention")
def admin_update_retention(
    payload: RetentionUpdateIn,
    admin_user: dict = Depends(require_permission("manage_compliance_settings")),
):
    updated = update_retention_policy(
        payload.dataCategory,
        payload.retentionDays,
        payload.legalBasis,
        admin_user["id"],
    )
    log_privacy_audit(
        actor_user_id=admin_user["id"],
        target_user_id=None,
        event_type="retention_policy_updated",
        policy_version=POLICY_VERSION,
        metadata={"category": payload.dataCategory, "days": payload.retentionDays},
    )
    return {"retention": updated}


@router.post("/breaches", status_code=status.HTTP_201_CREATED)
def admin_create_breach(
    payload: BreachCreateIn,
    admin_user: dict = Depends(require_permission("manage_breaches")),
):
    created = create_data_breach(payload.model_dump(), admin_user["id"])
    log_privacy_audit(
        actor_user_id=admin_user["id"],
        target_user_id=None,
        event_type="data_breach_logged",
        policy_version=POLICY_VERSION,
        metadata={"incidentRef": created["incident_ref"], "severity": payload.severity},
    )
    return {"breach": created}


@router.put("/settings")
def admin_update_compliance_setting(
    payload: ComplianceSettingIn,
    admin_user: dict = Depends(require_permission("manage_compliance_settings")),
):
    set_compliance_setting(payload.key, payload.value, admin_user["id"])
    log_privacy_audit(
        actor_user_id=admin_user["id"],
        target_user_id=None,
        event_type="compliance_setting_updated",
        policy_version=POLICY_VERSION,
        metadata={"key": payload.key},
    )
    return {"ok": True, "settings": get_compliance_settings()}


@router.get("/export")
def admin_export_compliance(
    format: Literal["json", "csv"] = Query(default="json"),
    admin_user: dict = Depends(require_permission("export_compliance")),
):
    consents = list_cookie_consents(limit=500)
    acceptances = list_privacy_acceptances(limit=500)
    requests = list_privacy_requests(limit=500)
    grievances = list_privacy_grievances(limit=500)

    log_privacy_audit(
        actor_user_id=admin_user["id"],
        target_user_id=None,
        event_type=f"compliance_report_exported_{format}",
        policy_version=POLICY_VERSION,
    )

    if format == "csv":
        buf = io.StringIO()
        writer = csv.writer(buf)
        writer.writerow(["record_type", "id", "status_or_doc", "version", "timestamp"])
        for c in consents:
            writer.writerow([
                "cookie_consent",
                c.get("id", ""),
                c.get("consent_status", ""),
                c.get("policy_version", ""),
                c.get("updated_at", ""),
            ])
        for a in acceptances:
            writer.writerow([
                "privacy_acceptance",
                a.get("id", ""),
                a.get("document_type", ""),
                a.get("document_version", ""),
                a.get("accepted_at", ""),
            ])
        for r in requests:
            writer.writerow([
                "privacy_request",
                r.get("reference_id", ""),
                f"{r.get('request_type', '')}:{r.get('status', '')}",
                POLICY_VERSION,
                r.get("submitted_at", ""),
            ])
        for g in grievances:
            writer.writerow([
                "privacy_grievance",
                g.get("reference_number", ""),
                f"{g.get('category', '')}:{g.get('status', '')}",
                POLICY_VERSION,
                g.get("submitted_at", ""),
            ])
        return Response(
            content=buf.getvalue(),
            media_type="text/csv",
            headers={"Content-Disposition": 'attachment; filename="lax360-dpdp-compliance.csv"'},
        )

    return {
        "exportedAt": datetime.now(timezone.utc).isoformat(),
        "policyVersion": POLICY_VERSION,
        "consents": consents,
        "acceptances": acceptances,
        "requests": requests,
        "grievances": grievances,
    }
