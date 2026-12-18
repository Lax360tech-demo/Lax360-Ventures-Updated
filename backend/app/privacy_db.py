from datetime import datetime, timezone
import json
from typing import Any, Optional
import uuid

from .core.config import USE_SUPABASE
from .db import _supabase_request, get_sqlite_db

ALL_COMPLIANCE_PERMISSIONS = [
    "view_compliance",
    "view_consents",
    "manage_policies",
    "publish_policies",
    "manage_cookies",
    "view_privacy_requests",
    "process_privacy_requests",
    "approve_erasure",
    "manage_grievances",
    "manage_breaches",
    "export_compliance",
    "manage_compliance_settings",
]

DEFAULT_COOKIE_INVENTORY = [
    {
        "id": "ck_auth_token",
        "name": "lax360_access_token",
        "category": "necessary",
        "provider": "LAX360 First-Party",
        "purpose": "HttpOnly JWT session cookie used for secure authentication and session verification.",
        "duration": "24 hours",
        "is_active": True,
    },
    {
        "id": "ck_consent_pref",
        "name": "lax360_cookie_consent",
        "category": "necessary",
        "provider": "LAX360 First-Party",
        "purpose": "Stores accepted/partial cookie preference state across browser restarts.",
        "duration": "365 days",
        "is_active": True,
    },
    {
        "id": "ck_functional_ui",
        "name": "lax360_ui_prefs",
        "category": "functional",
        "provider": "LAX360 First-Party",
        "purpose": "Optional UI preferences (e.g., remembered catalogue filters). Disabled until consented.",
        "duration": "90 days",
        "is_active": False,
    },
    {
        "id": "ck_analytics_usage",
        "name": "lax360_analytics",
        "category": "analytics",
        "provider": "None active by default",
        "purpose": "Website usage statistics and performance monitoring. Blocked until Analytics consent is granted.",
        "duration": "90 days",
        "is_active": False,
    },
    {
        "id": "ck_marketing",
        "name": "lax360_marketing",
        "category": "marketing",
        "provider": "None active by default",
        "purpose": "Campaign attribution and marketing tracking, if enabled in the future. Blocked by default.",
        "duration": "90 days",
        "is_active": False,
    },
]

DEFAULT_RETENTION_POLICIES = [
    ("user_accounts", 1095, "Contractual / account lifecycle [Management Confirmation Required]"),
    ("contact_enquiries", 365, "Legitimate business enquiry follow-up [Management Confirmation Required]"),
    ("demo_requests", 730, "Pre-contractual demonstration records [Management Confirmation Required]"),
    ("chatbot_conversations", 30, "Session-only client-side by default [Management Confirmation Required]"),
    ("consent_records", 1825, "DPDP Act accountability & proof of consent [Management Confirmation Required]"),
    ("security_audit_logs", 1825, "Security & statutory audit obligations [Management Confirmation Required]"),
]


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _parse_json(val: Any, default: Any):
    if isinstance(val, (dict, list)):
        return val
    if isinstance(val, str) and val.strip():
        try:
            return json.loads(val)
        except Exception:
            return default
    return default


def init_privacy_tables() -> None:
    if not USE_SUPABASE:
        with get_sqlite_db() as conn:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS cookie_consents (
                    id TEXT PRIMARY KEY,
                    user_id TEXT NULL,
                    consent_id TEXT NOT NULL,
                    consent_status TEXT NOT NULL,
                    essential_cookies INTEGER NOT NULL DEFAULT 1,
                    analytics_cookies INTEGER NOT NULL DEFAULT 0,
                    functional_cookies INTEGER NOT NULL DEFAULT 0,
                    marketing_cookies INTEGER NOT NULL DEFAULT 0,
                    consent_version TEXT NOT NULL,
                    policy_version TEXT NOT NULL,
                    source TEXT NOT NULL DEFAULT 'banner',
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL,
                    withdrawn_at TEXT NULL
                );
                CREATE TABLE IF NOT EXISTS privacy_acceptances (
                    id TEXT PRIMARY KEY,
                    user_id TEXT NOT NULL,
                    document_type TEXT NOT NULL,
                    document_version TEXT NOT NULL,
                    accepted INTEGER NOT NULL DEFAULT 0,
                    accepted_at TEXT NOT NULL,
                    acceptance_method TEXT NOT NULL DEFAULT 'web_form'
                );
                CREATE TABLE IF NOT EXISTS legal_policies (
                    id TEXT PRIMARY KEY,
                    slug TEXT NOT NULL,
                    title TEXT NOT NULL,
                    version TEXT NOT NULL,
                    content_json TEXT NOT NULL DEFAULT '{}',
                    status TEXT NOT NULL DEFAULT 'draft',
                    effective_date TEXT NOT NULL DEFAULT '',
                    requires_reconsent INTEGER NOT NULL DEFAULT 0,
                    published_by TEXT NULL,
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS cookie_inventory (
                    id TEXT PRIMARY KEY,
                    name TEXT NOT NULL,
                    category TEXT NOT NULL,
                    provider TEXT NOT NULL,
                    purpose TEXT NOT NULL,
                    duration TEXT NOT NULL,
                    is_active INTEGER NOT NULL DEFAULT 1,
                    updated_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS privacy_requests (
                    id TEXT PRIMARY KEY,
                    reference_id TEXT NOT NULL,
                    user_id TEXT NULL,
                    requester_email TEXT NOT NULL DEFAULT '',
                    request_type TEXT NOT NULL,
                    description TEXT NOT NULL,
                    status TEXT NOT NULL DEFAULT 'submitted',
                    verification_status TEXT NOT NULL DEFAULT 'verified',
                    assigned_to TEXT NOT NULL DEFAULT '',
                    due_date TEXT NOT NULL DEFAULT '',
                    resolution_details TEXT NOT NULL DEFAULT '',
                    internal_notes TEXT NOT NULL DEFAULT '',
                    submitted_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS privacy_grievances (
                    id TEXT PRIMARY KEY,
                    reference_number TEXT NOT NULL,
                    user_id TEXT NULL,
                    requester_email TEXT NOT NULL DEFAULT '',
                    category TEXT NOT NULL,
                    priority TEXT NOT NULL DEFAULT 'medium',
                    description TEXT NOT NULL,
                    status TEXT NOT NULL DEFAULT 'submitted',
                    assigned_to TEXT NOT NULL DEFAULT '',
                    due_date TEXT NOT NULL DEFAULT '',
                    resolution_details TEXT NOT NULL DEFAULT '',
                    response_history_json TEXT NOT NULL DEFAULT '[]',
                    submitted_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS data_breaches (
                    id TEXT PRIMARY KEY,
                    incident_ref TEXT NOT NULL,
                    title TEXT NOT NULL,
                    severity TEXT NOT NULL DEFAULT 'medium',
                    affected_categories_json TEXT NOT NULL DEFAULT '[]',
                    impact_assessment TEXT NOT NULL DEFAULT '',
                    containment_actions TEXT NOT NULL DEFAULT '',
                    remediation_actions TEXT NOT NULL DEFAULT '',
                    notification_required INTEGER NOT NULL DEFAULT 0,
                    approval_status TEXT NOT NULL DEFAULT 'pending_management_approval',
                    status TEXT NOT NULL DEFAULT 'reported',
                    reported_by TEXT NOT NULL DEFAULT '',
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS retention_policies (
                    id TEXT PRIMARY KEY,
                    data_category TEXT NOT NULL UNIQUE,
                    retention_days INTEGER NOT NULL,
                    legal_basis TEXT NOT NULL DEFAULT '',
                    auto_purge_enabled INTEGER NOT NULL DEFAULT 0,
                    updated_by TEXT NOT NULL DEFAULT '',
                    updated_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS compliance_settings (
                    key TEXT PRIMARY KEY,
                    value_json TEXT NOT NULL DEFAULT '{}',
                    updated_by TEXT NOT NULL DEFAULT '',
                    updated_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS privacy_audit_logs (
                    id TEXT PRIMARY KEY,
                    actor_user_id TEXT NULL,
                    target_user_id TEXT NULL,
                    event_type TEXT NOT NULL,
                    consent_version TEXT NOT NULL DEFAULT '',
                    policy_version TEXT NOT NULL DEFAULT '',
                    metadata_json TEXT NOT NULL DEFAULT '{}',
                    event_timestamp TEXT NOT NULL
                );
                """
            )
            cols = {row["name"] for row in conn.execute("PRAGMA table_info(users)").fetchall()}
            if "permissions_json" not in cols:
                conn.execute("ALTER TABLE users ADD COLUMN permissions_json TEXT NOT NULL DEFAULT '[]'")
            if "age_verified_status" not in cols:
                conn.execute(
                    "ALTER TABLE users ADD COLUMN age_verified_status TEXT NOT NULL DEFAULT 'adult_self_declared'"
                )

            now = _now_iso()
            for ck in DEFAULT_COOKIE_INVENTORY:
                conn.execute(
                    """
                    INSERT OR IGNORE INTO cookie_inventory (id, name, category, provider, purpose, duration, is_active, updated_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        ck["id"],
                        ck["name"],
                        ck["category"],
                        ck["provider"],
                        ck["purpose"],
                        ck["duration"],
                        int(ck["is_active"]),
                        now,
                    ),
                )
            for cat, days, basis in DEFAULT_RETENTION_POLICIES:
                conn.execute(
                    """
                    INSERT OR IGNORE INTO retention_policies (id, data_category, retention_days, legal_basis, auto_purge_enabled, updated_by, updated_at)
                    VALUES (?, ?, ?, ?, 0, 'system_seed', ?)
                    """,
                    (f"ret_{cat}", cat, days, basis, now),
                )


def revoke_all_user_sessions(user_id: str) -> None:
    if USE_SUPABASE:
        _supabase_request(
            "PATCH",
            "user_sessions",
            params={"user_id": f"eq.{user_id}"},
            json_body={"revoked": True},
        )
        return
    with get_sqlite_db() as conn:
        conn.execute("UPDATE user_sessions SET revoked = 1 WHERE user_id = ?", (user_id,))


def anonymize_and_deactivate_user(user_id: str) -> None:
    anon_email = f"deleted_{user_id}@anonymized.lax360.local"
    if USE_SUPABASE:
        _supabase_request(
            "PATCH",
            "users",
            params={"id": f"eq.{user_id}"},
            json_body={
                "full_name": "Deleted User",
                "email": anon_email,
                "mobile": "",
                "profile_data": {},
                "is_active": False,
            },
        )
        revoke_all_user_sessions(user_id)
        return
    with get_sqlite_db() as conn:
        conn.execute(
            """
            UPDATE users
            SET full_name = 'Deleted User', email = ?, mobile = '', profile_data = '{}', is_active = 0
            WHERE id = ?
            """,
            (anon_email, user_id),
        )
        conn.execute("UPDATE user_sessions SET revoked = 1 WHERE user_id = ?", (user_id,))


def save_cookie_consent(
    *,
    user_id: Optional[str],
    consent_id: str,
    consent_status: str,
    essential_cookies: bool,
    analytics_cookies: bool,
    functional_cookies: bool,
    marketing_cookies: bool,
    consent_version: str,
    policy_version: str,
    source: str = "banner",
    withdrawn_at: Optional[str] = None,
) -> dict:
    now = _now_iso()
    rec_id = f"cns_{uuid.uuid4().hex[:12]}"
    rec = {
        "id": rec_id,
        "user_id": user_id,
        "consent_id": consent_id,
        "consent_status": consent_status,
        "essential_cookies": bool(essential_cookies) if USE_SUPABASE else int(bool(essential_cookies)),
        "analytics_cookies": bool(analytics_cookies) if USE_SUPABASE else int(bool(analytics_cookies)),
        "functional_cookies": bool(functional_cookies) if USE_SUPABASE else int(bool(functional_cookies)),
        "marketing_cookies": bool(marketing_cookies) if USE_SUPABASE else int(bool(marketing_cookies)),
        "consent_version": consent_version,
        "policy_version": policy_version,
        "source": source,
        "created_at": now,
        "updated_at": now,
        "withdrawn_at": withdrawn_at,
    }
    if USE_SUPABASE:
        rows = _supabase_request("POST", "cookie_consents", json_body=rec, prefer="return=representation")
        return rows[0] if rows else rec
    with get_sqlite_db() as conn:
        conn.execute(
            """
            INSERT INTO cookie_consents (
                id, user_id, consent_id, consent_status,
                essential_cookies, analytics_cookies, functional_cookies, marketing_cookies,
                consent_version, policy_version, source, created_at, updated_at, withdrawn_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            tuple(rec.values()),
        )
        return dict(conn.execute("SELECT * FROM cookie_consents WHERE id = ?", (rec_id,)).fetchone())


def list_cookie_consents(*, user_id: Optional[str] = None, limit: int = 250) -> list[dict]:
    if USE_SUPABASE:
        params: dict[str, str] = {"select": "*", "order": "updated_at.desc", "limit": str(limit)}
        if user_id:
            params["user_id"] = f"eq.{user_id}"
        return _supabase_request("GET", "cookie_consents", params=params) or []
    with get_sqlite_db() as conn:
        if user_id:
            rows = conn.execute(
                "SELECT * FROM cookie_consents WHERE user_id = ? ORDER BY updated_at DESC LIMIT ?",
                (user_id, limit),
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT * FROM cookie_consents ORDER BY updated_at DESC LIMIT ?",
                (limit,),
            ).fetchall()
        return [dict(r) for r in rows]


def save_privacy_acceptance(
    *,
    user_id: str,
    document_type: str,
    document_version: str,
    accepted: bool,
    acceptance_method: str = "web_form",
) -> dict:
    now = _now_iso()
    rec_id = f"acc_{uuid.uuid4().hex[:12]}"
    rec = {
        "id": rec_id,
        "user_id": user_id,
        "document_type": document_type,
        "document_version": document_version,
        "accepted": bool(accepted) if USE_SUPABASE else int(bool(accepted)),
        "accepted_at": now,
        "acceptance_method": acceptance_method,
    }
    if USE_SUPABASE:
        rows = _supabase_request("POST", "privacy_acceptances", json_body=rec, prefer="return=representation")
        return rows[0] if rows else rec
    with get_sqlite_db() as conn:
        conn.execute(
            """
            INSERT INTO privacy_acceptances (id, user_id, document_type, document_version, accepted, accepted_at, acceptance_method)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            tuple(rec.values()),
        )
        return dict(conn.execute("SELECT * FROM privacy_acceptances WHERE id = ?", (rec_id,)).fetchone())


def list_privacy_acceptances(*, user_id: Optional[str] = None, limit: int = 250) -> list[dict]:
    if USE_SUPABASE:
        params: dict[str, str] = {"select": "*", "order": "accepted_at.desc", "limit": str(limit)}
        if user_id:
            params["user_id"] = f"eq.{user_id}"
        return _supabase_request("GET", "privacy_acceptances", params=params) or []
    with get_sqlite_db() as conn:
        if user_id:
            rows = conn.execute(
                "SELECT * FROM privacy_acceptances WHERE user_id = ? ORDER BY accepted_at DESC LIMIT ?",
                (user_id, limit),
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT * FROM privacy_acceptances ORDER BY accepted_at DESC LIMIT ?",
                (limit,),
            ).fetchall()
        return [dict(r) for r in rows]


def create_privacy_request(
    *,
    user_id: Optional[str],
    requester_email: str,
    request_type: str,
    description: str,
    status_val: str = "submitted",
    verification_status: str = "verified",
    resolution_details: str = "",
) -> dict:
    now = _now_iso()
    req_id = f"preq_{uuid.uuid4().hex[:12]}"
    ref_id = f"LX-DPDP-{uuid.uuid4().hex[:6].upper()}"
    rec = {
        "id": req_id,
        "reference_id": ref_id,
        "user_id": user_id,
        "requester_email": requester_email.strip().lower(),
        "request_type": request_type,
        "description": description.strip(),
        "status": status_val,
        "verification_status": verification_status,
        "assigned_to": "",
        "due_date": "",
        "resolution_details": resolution_details,
        "internal_notes": "",
        "submitted_at": now,
        "updated_at": now,
    }
    if USE_SUPABASE:
        rows = _supabase_request("POST", "privacy_requests", json_body=rec, prefer="return=representation")
        return rows[0] if rows else rec
    with get_sqlite_db() as conn:
        conn.execute(
            """
            INSERT INTO privacy_requests (
                id, reference_id, user_id, requester_email, request_type, description,
                status, verification_status, assigned_to, due_date, resolution_details,
                internal_notes, submitted_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            tuple(rec.values()),
        )
        return dict(conn.execute("SELECT * FROM privacy_requests WHERE id = ?", (req_id,)).fetchone())


def list_privacy_requests(*, user_id: Optional[str] = None, limit: int = 250) -> list[dict]:
    if USE_SUPABASE:
        params: dict[str, str] = {"select": "*", "order": "submitted_at.desc", "limit": str(limit)}
        if user_id:
            params["user_id"] = f"eq.{user_id}"
        return _supabase_request("GET", "privacy_requests", params=params) or []
    with get_sqlite_db() as conn:
        if user_id:
            rows = conn.execute(
                "SELECT * FROM privacy_requests WHERE user_id = ? ORDER BY submitted_at DESC LIMIT ?",
                (user_id, limit),
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT * FROM privacy_requests ORDER BY submitted_at DESC LIMIT ?",
                (limit,),
            ).fetchall()
        return [dict(r) for r in rows]


def update_privacy_request(
    *,
    request_id: str,
    status_val: str,
    assigned_to: Optional[str] = None,
    due_date: Optional[str] = None,
    resolution_details: Optional[str] = None,
    internal_notes: Optional[str] = None,
) -> Optional[dict]:
    now = _now_iso()
    updates: dict[str, Any] = {"status": status_val, "updated_at": now}
    if assigned_to is not None:
        updates["assigned_to"] = assigned_to
    if due_date is not None:
        updates["due_date"] = due_date
    if resolution_details is not None:
        updates["resolution_details"] = resolution_details
    if internal_notes is not None:
        updates["internal_notes"] = internal_notes

    if USE_SUPABASE:
        rows = _supabase_request(
            "PATCH",
            "privacy_requests",
            params={"id": f"eq.{request_id}"},
            json_body=updates,
            prefer="return=representation",
        )
        return rows[0] if rows else None

    set_clause = ", ".join(f"{k} = ?" for k in updates)
    vals = list(updates.values()) + [request_id]
    with get_sqlite_db() as conn:
        conn.execute(f"UPDATE privacy_requests SET {set_clause} WHERE id = ?", vals)
        row = conn.execute("SELECT * FROM privacy_requests WHERE id = ?", (request_id,)).fetchone()
        return dict(row) if row else None


def create_privacy_grievance(
    *,
    user_id: Optional[str],
    requester_email: str,
    category: str,
    priority: str,
    description: str,
) -> dict:
    now = _now_iso()
    gid = f"grv_{uuid.uuid4().hex[:12]}"
    ref = f"LX-GRV-{uuid.uuid4().hex[:6].upper()}"
    rec = {
        "id": gid,
        "reference_number": ref,
        "user_id": user_id,
        "requester_email": requester_email.strip().lower(),
        "category": category,
        "priority": priority,
        "description": description.strip(),
        "status": "submitted",
        "assigned_to": "",
        "due_date": "",
        "resolution_details": "",
        "response_history_json": [] if USE_SUPABASE else "[]",
        "submitted_at": now,
        "updated_at": now,
    }
    if USE_SUPABASE:
        rows = _supabase_request("POST", "privacy_grievances", json_body=rec, prefer="return=representation")
        return rows[0] if rows else rec
    with get_sqlite_db() as conn:
        conn.execute(
            """
            INSERT INTO privacy_grievances (
                id, reference_number, user_id, requester_email, category, priority,
                description, status, assigned_to, due_date, resolution_details,
                response_history_json, submitted_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            tuple(rec.values()),
        )
        return dict(conn.execute("SELECT * FROM privacy_grievances WHERE id = ?", (gid,)).fetchone())


def list_privacy_grievances(*, user_id: Optional[str] = None, limit: int = 250) -> list[dict]:
    if USE_SUPABASE:
        params: dict[str, str] = {"select": "*", "order": "submitted_at.desc", "limit": str(limit)}
        if user_id:
            params["user_id"] = f"eq.{user_id}"
        return _supabase_request("GET", "privacy_grievances", params=params) or []
    with get_sqlite_db() as conn:
        if user_id:
            rows = conn.execute(
                "SELECT * FROM privacy_grievances WHERE user_id = ? ORDER BY submitted_at DESC LIMIT ?",
                (user_id, limit),
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT * FROM privacy_grievances ORDER BY submitted_at DESC LIMIT ?",
                (limit,),
            ).fetchall()
        return [dict(r) for r in rows]


def update_privacy_grievance(
    *,
    grievance_id: str,
    status_val: str,
    assigned_to: Optional[str] = None,
    resolution_details: Optional[str] = None,
) -> Optional[dict]:
    now = _now_iso()
    updates: dict[str, Any] = {"status": status_val, "updated_at": now}
    if assigned_to is not None:
        updates["assigned_to"] = assigned_to
    if resolution_details is not None:
        updates["resolution_details"] = resolution_details
    if USE_SUPABASE:
        rows = _supabase_request(
            "PATCH",
            "privacy_grievances",
            params={"id": f"eq.{grievance_id}"},
            json_body=updates,
            prefer="return=representation",
        )
        return rows[0] if rows else None
    set_clause = ", ".join(f"{k} = ?" for k in updates)
    vals = list(updates.values()) + [grievance_id]
    with get_sqlite_db() as conn:
        conn.execute(f"UPDATE privacy_grievances SET {set_clause} WHERE id = ?", vals)
        row = conn.execute("SELECT * FROM privacy_grievances WHERE id = ?", (grievance_id,)).fetchone()
        return dict(row) if row else None


def list_cookie_inventory() -> list[dict]:
    if USE_SUPABASE:
        return _supabase_request("GET", "cookie_inventory", params={"select": "*", "order": "category.asc"}) or []
    with get_sqlite_db() as conn:
        rows = conn.execute("SELECT * FROM cookie_inventory ORDER BY category ASC, name ASC").fetchall()
        return [dict(r) for r in rows]


def upsert_cookie_item(item: dict) -> dict:
    now = _now_iso()
    cid = item.get("id") or f"ck_{uuid.uuid4().hex[:8]}"
    rec = {
        "id": cid,
        "name": item["name"],
        "category": item["category"],
        "provider": item.get("provider", "LAX360 First-Party"),
        "purpose": item["purpose"],
        "duration": item["duration"],
        "is_active": bool(item.get("is_active", True)) if USE_SUPABASE else int(bool(item.get("is_active", True))),
        "updated_at": now,
    }
    if USE_SUPABASE:
        rows = _supabase_request(
            "POST",
            "cookie_inventory",
            params={"on_conflict": "id"},
            json_body=rec,
            prefer="resolution=merge-duplicates,return=representation",
        )
        return rows[0] if rows else rec
    with get_sqlite_db() as conn:
        conn.execute(
            """
            INSERT INTO cookie_inventory (id, name, category, provider, purpose, duration, is_active, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                name = excluded.name,
                category = excluded.category,
                provider = excluded.provider,
                purpose = excluded.purpose,
                duration = excluded.duration,
                is_active = excluded.is_active,
                updated_at = excluded.updated_at
            """,
            tuple(rec.values()),
        )
        return dict(conn.execute("SELECT * FROM cookie_inventory WHERE id = ?", (cid,)).fetchone())


def list_legal_policies() -> list[dict]:
    if USE_SUPABASE:
        return _supabase_request("GET", "legal_policies", params={"select": "*", "order": "updated_at.desc"}) or []
    with get_sqlite_db() as conn:
        rows = conn.execute("SELECT * FROM legal_policies ORDER BY updated_at DESC").fetchall()
        out = []
        for r in rows:
            d = dict(r)
            d["content_json"] = _parse_json(d.get("content_json"), {})
            out.append(d)
        return out


def save_legal_policy(item: dict, actor_id: str) -> dict:
    now = _now_iso()
    pid = item.get("id") or f"pol_{uuid.uuid4().hex[:10]}"
    content = item.get("content_json") or {}
    rec = {
        "id": pid,
        "slug": item["slug"],
        "title": item["title"],
        "version": item["version"],
        "content_json": content if USE_SUPABASE else json.dumps(content),
        "status": item.get("status", "draft"),
        "effective_date": item.get("effective_date", ""),
        "requires_reconsent": bool(item.get("requires_reconsent", False))
        if USE_SUPABASE
        else int(bool(item.get("requires_reconsent", False))),
        "published_by": actor_id if item.get("status") == "published" else item.get("published_by"),
        "created_at": item.get("created_at") or now,
        "updated_at": now,
    }
    if USE_SUPABASE:
        rows = _supabase_request(
            "POST",
            "legal_policies",
            params={"on_conflict": "id"},
            json_body=rec,
            prefer="resolution=merge-duplicates,return=representation",
        )
        return rows[0] if rows else rec
    with get_sqlite_db() as conn:
        conn.execute(
            """
            INSERT INTO legal_policies (
                id, slug, title, version, content_json, status, effective_date,
                requires_reconsent, published_by, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                title = excluded.title,
                version = excluded.version,
                content_json = excluded.content_json,
                status = excluded.status,
                effective_date = excluded.effective_date,
                requires_reconsent = excluded.requires_reconsent,
                published_by = excluded.published_by,
                updated_at = excluded.updated_at
            """,
            tuple(rec.values()),
        )
        row = dict(conn.execute("SELECT * FROM legal_policies WHERE id = ?", (pid,)).fetchone())
        row["content_json"] = _parse_json(row.get("content_json"), {})
        return row


def list_retention_policies() -> list[dict]:
    if USE_SUPABASE:
        return _supabase_request("GET", "retention_policies", params={"select": "*", "order": "data_category.asc"}) or []
    with get_sqlite_db() as conn:
        rows = conn.execute("SELECT * FROM retention_policies ORDER BY data_category ASC").fetchall()
        return [dict(r) for r in rows]


def update_retention_policy(data_category: str, retention_days: int, legal_basis: str, actor_id: str) -> dict:
    now = _now_iso()
    rid = f"ret_{data_category}"
    rec = {
        "id": rid,
        "data_category": data_category,
        "retention_days": int(retention_days),
        "legal_basis": legal_basis,
        "auto_purge_enabled": False if USE_SUPABASE else 0,
        "updated_by": actor_id,
        "updated_at": now,
    }
    if USE_SUPABASE:
        rows = _supabase_request(
            "POST",
            "retention_policies",
            params={"on_conflict": "data_category"},
            json_body=rec,
            prefer="resolution=merge-duplicates,return=representation",
        )
        return rows[0] if rows else rec
    with get_sqlite_db() as conn:
        conn.execute(
            """
            INSERT INTO retention_policies (id, data_category, retention_days, legal_basis, auto_purge_enabled, updated_by, updated_at)
            VALUES (?, ?, ?, ?, 0, ?, ?)
            ON CONFLICT(data_category) DO UPDATE SET
                retention_days = excluded.retention_days,
                legal_basis = excluded.legal_basis,
                updated_by = excluded.updated_by,
                updated_at = excluded.updated_at
            """,
            (rid, data_category, int(retention_days), legal_basis, actor_id, now),
        )
        return dict(conn.execute("SELECT * FROM retention_policies WHERE data_category = ?", (data_category,)).fetchone())


def list_data_breaches() -> list[dict]:
    if USE_SUPABASE:
        return _supabase_request("GET", "data_breaches", params={"select": "*", "order": "created_at.desc"}) or []
    with get_sqlite_db() as conn:
        rows = conn.execute("SELECT * FROM data_breaches ORDER BY created_at DESC").fetchall()
        out = []
        for r in rows:
            d = dict(r)
            d["affected_categories_json"] = _parse_json(d.get("affected_categories_json"), [])
            out.append(d)
        return out


def create_data_breach(item: dict, reporter_id: str) -> dict:
    now = _now_iso()
    bid = f"brc_{uuid.uuid4().hex[:10]}"
    ref = f"LX-INC-{uuid.uuid4().hex[:6].upper()}"
    cats = item.get("affected_categories") or []
    rec = {
        "id": bid,
        "incident_ref": ref,
        "title": item["title"],
        "severity": item.get("severity", "medium"),
        "affected_categories_json": cats if USE_SUPABASE else json.dumps(cats),
        "impact_assessment": item.get("impact_assessment", ""),
        "containment_actions": item.get("containment_actions", ""),
        "remediation_actions": item.get("remediation_actions", ""),
        "notification_required": bool(item.get("notification_required", False))
        if USE_SUPABASE
        else int(bool(item.get("notification_required", False))),
        "approval_status": "pending_management_approval",
        "status": item.get("status", "reported"),
        "reported_by": reporter_id,
        "created_at": now,
        "updated_at": now,
    }
    if USE_SUPABASE:
        rows = _supabase_request("POST", "data_breaches", json_body=rec, prefer="return=representation")
        return rows[0] if rows else rec
    with get_sqlite_db() as conn:
        conn.execute(
            """
            INSERT INTO data_breaches (
                id, incident_ref, title, severity, affected_categories_json, impact_assessment,
                containment_actions, remediation_actions, notification_required, approval_status,
                status, reported_by, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            tuple(rec.values()),
        )
        row = dict(conn.execute("SELECT * FROM data_breaches WHERE id = ?", (bid,)).fetchone())
        row["affected_categories_json"] = _parse_json(row.get("affected_categories_json"), [])
        return row


def get_compliance_settings() -> dict:
    if USE_SUPABASE:
        rows = _supabase_request("GET", "compliance_settings", params={"select": "key,value_json"}) or []
        return {r["key"]: r["value_json"] for r in rows}
    with get_sqlite_db() as conn:
        rows = conn.execute("SELECT key, value_json FROM compliance_settings").fetchall()
        return {r["key"]: _parse_json(r["value_json"], {}) for r in rows}


def set_compliance_setting(key: str, value: Any, actor_id: str) -> None:
    now = _now_iso()
    if USE_SUPABASE:
        _supabase_request(
            "POST",
            "compliance_settings",
            params={"on_conflict": "key"},
            json_body={"key": key, "value_json": value, "updated_by": actor_id, "updated_at": now},
            prefer="resolution=merge-duplicates,return=minimal",
        )
        return
    with get_sqlite_db() as conn:
        conn.execute(
            """
            INSERT INTO compliance_settings (key, value_json, updated_by, updated_at)
            VALUES (?, ?, ?, ?)
            ON CONFLICT(key) DO UPDATE SET
                value_json = excluded.value_json,
                updated_by = excluded.updated_by,
                updated_at = excluded.updated_at
            """,
            (key, json.dumps(value), actor_id, now),
        )


def log_privacy_audit(
    *,
    actor_user_id: Optional[str],
    target_user_id: Optional[str],
    event_type: str,
    consent_version: str = "",
    policy_version: str = "",
    metadata: Optional[dict[str, Any]] = None,
) -> dict:
    now = _now_iso()
    lid = f"paud_{uuid.uuid4().hex[:12]}"
    meta = metadata or {}
    rec = {
        "id": lid,
        "actor_user_id": actor_user_id,
        "target_user_id": target_user_id,
        "event_type": event_type,
        "consent_version": consent_version,
        "policy_version": policy_version,
        "metadata_json": meta if USE_SUPABASE else json.dumps(meta),
        "event_timestamp": now,
    }
    if USE_SUPABASE:
        rows = _supabase_request("POST", "privacy_audit_logs", json_body=rec, prefer="return=representation")
        return rows[0] if rows else rec
    with get_sqlite_db() as conn:
        conn.execute(
            """
            INSERT INTO privacy_audit_logs (
                id, actor_user_id, target_user_id, event_type,
                consent_version, policy_version, metadata_json, event_timestamp
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            tuple(rec.values()),
        )
        row = dict(conn.execute("SELECT * FROM privacy_audit_logs WHERE id = ?", (lid,)).fetchone())
        row["metadata_json"] = _parse_json(row.get("metadata_json"), {})
        return row


def list_privacy_audit_logs(*, user_id: Optional[str] = None, limit: int = 250) -> list[dict]:
    if USE_SUPABASE:
        params: dict[str, str] = {"select": "*", "order": "event_timestamp.desc", "limit": str(limit)}
        if user_id:
            params["actor_user_id"] = f"eq.{user_id}"
        return _supabase_request("GET", "privacy_audit_logs", params=params) or []
    with get_sqlite_db() as conn:
        if user_id:
            rows = conn.execute(
                "SELECT * FROM privacy_audit_logs WHERE actor_user_id = ? OR target_user_id = ? ORDER BY event_timestamp DESC LIMIT ?",
                (user_id, user_id, limit),
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT * FROM privacy_audit_logs ORDER BY event_timestamp DESC LIMIT ?",
                (limit,),
            ).fetchall()
        return [dict(r) for r in rows]
