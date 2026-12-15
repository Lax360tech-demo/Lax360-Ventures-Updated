from contextlib import contextmanager
from datetime import datetime, timezone
import json
import sqlite3
from typing import Any, Optional
import uuid

import httpx

from .core.config import (
    DATABASE_PATH,
    DATA_DIR,
    SUPER_ADMIN_EMAIL,
    SUPER_ADMIN_MOBILE,
    SUPER_ADMIN_NAME,
    SUPER_ADMIN_PASSWORD,
    SUPABASE_SERVICE_ROLE_KEY,
    SUPABASE_URL,
    USE_SUPABASE,
)
from .core.security import hash_password


def _supabase_headers(prefer: Optional[str] = None) -> dict[str, str]:
    headers = {
        "apikey": SUPABASE_SERVICE_ROLE_KEY,
        "Content-Type": "application/json",
    }

    # New Supabase secret keys are NOT JWT tokens.
    # Do not send them as Bearer tokens.
    if not SUPABASE_SERVICE_ROLE_KEY.startswith("sb_secret_"):
        headers["Authorization"] = (
            f"Bearer {SUPABASE_SERVICE_ROLE_KEY}"
        )

    if prefer:
        headers["Prefer"] = prefer

    return headers


def _supabase_request(
    method: str,
    table: str,
    *,
    params: Optional[dict] = None,
    json_body: Optional[dict] = None,
    prefer: Optional[str] = None,
):
    url = f"{SUPABASE_URL}/rest/v1/{table}"
    with httpx.Client(timeout=10.0) as client:
        resp = client.request(
            method,
            url,
            params=params,
            json=json_body,
            headers=_supabase_headers(prefer=prefer),
        )
    if resp.status_code >= 400:
        detail = resp.text
        try:
            err_json = resp.json()
            detail = err_json.get("message") or err_json.get("hint") or detail
        except Exception:
            pass
        raise RuntimeError(f"Supabase error ({resp.status_code}): {detail}")
    if not resp.text:
        return None
    return resp.json()


def get_connection() -> sqlite3.Connection:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(DATABASE_PATH), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


@contextmanager
def get_sqlite_db():
    conn = get_connection()
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def check_db_connection() -> str:
    """Verify database connectivity and return the active database backend name."""
    if USE_SUPABASE:
        _supabase_request("GET", "users", params={"select": "id", "limit": "1"})
        return "supabase"
    with get_sqlite_db() as conn:
        conn.execute("SELECT 1").fetchone()
    return "sqlite"


def get_user_by_email(email: str) -> Optional[dict]:
    normalized = email.strip().lower()
    if USE_SUPABASE:
        rows = _supabase_request(
            "GET",
            "users",
            params={"email": f"eq.{normalized}", "select": "*", "limit": "1"},
        )
        return rows[0] if rows else None
    with get_sqlite_db() as conn:
        row = conn.execute("SELECT * FROM users WHERE email = ?", (normalized,)).fetchone()
        return dict(row) if row else None


def get_user_by_id(user_id: str) -> Optional[dict]:
    if USE_SUPABASE:
        rows = _supabase_request(
            "GET",
            "users",
            params={"id": f"eq.{user_id}", "select": "*", "limit": "1"},
        )
        return rows[0] if rows else None
    with get_sqlite_db() as conn:
        row = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
        return dict(row) if row else None


def create_user(
    *,
    full_name: str,
    email: str,
    mobile: str,
    password_hash: str,
    role: str = "user",
    profile_data: Optional[dict[str, Any]] = None,
    user_id: Optional[str] = None,
) -> dict:
    uid = user_id or f"usr_{uuid.uuid4().hex[:12]}"
    now_iso = datetime.now(timezone.utc).isoformat()
    normalized_profile = profile_data or {}
    record = {
        "id": uid,
        "full_name": full_name,
        "email": email.strip().lower(),
        "mobile": mobile or "",
        "password_hash": password_hash,
        "role": role,
        "profile_data": normalized_profile if USE_SUPABASE else json.dumps(normalized_profile),
        "is_active": True if USE_SUPABASE else 1,
        "created_at": now_iso,
    }
    if USE_SUPABASE:
        try:
            rows = _supabase_request(
                "POST",
                "users",
                json_body=record,
                prefer="return=representation",
            )
            return rows[0] if rows else record
        except RuntimeError as exc:
            # Fallback if Supabase table has not yet had profile_data column migrated
            if "profile_data" in str(exc):
                fallback_record = {k: v for k, v in record.items() if k != "profile_data"}
                rows = _supabase_request(
                    "POST",
                    "users",
                    json_body=fallback_record,
                    prefer="return=representation",
                )
                return rows[0] if rows else fallback_record
            raise

    with get_sqlite_db() as conn:
        conn.execute(
            """
            INSERT INTO users (id, full_name, email, mobile, password_hash, role, profile_data, is_active, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                record["id"],
                record["full_name"],
                record["email"],
                record["mobile"],
                record["password_hash"],
                record["role"],
                record["profile_data"],
                record["is_active"],
                record["created_at"],
            ),
        )
        row = conn.execute("SELECT * FROM users WHERE id = ?", (uid,)).fetchone()
        return dict(row)


def list_all_users() -> list[dict]:
    if USE_SUPABASE:
        try:
            return _supabase_request(
                "GET",
                "users",
                params={
                    "select": "id,full_name,email,mobile,role,profile_data,is_active,created_at",
                    "order": "created_at.desc",
                },
            ) or []
        except RuntimeError as exc:
            if "profile_data" in str(exc):
                return _supabase_request(
                    "GET",
                    "users",
                    params={
                        "select": "id,full_name,email,mobile,role,is_active,created_at",
                        "order": "created_at.desc",
                    },
                ) or []
            raise
    with get_sqlite_db() as conn:
        rows = conn.execute(
            "SELECT id, full_name, email, mobile, role, profile_data, is_active, created_at FROM users ORDER BY created_at DESC"
        ).fetchall()
        return [dict(r) for r in rows]


def create_session(*, jti: str, user_id: str, expires_at: str) -> None:
    now_iso = datetime.now(timezone.utc).isoformat()
    if USE_SUPABASE:
        _supabase_request(
            "POST",
            "user_sessions",
            json_body={
                "jti": jti,
                "user_id": user_id,
                "expires_at": expires_at,
                "revoked": False,
                "created_at": now_iso,
            },
        )
        return

    with get_sqlite_db() as conn:
        conn.execute(
            """
            INSERT INTO user_sessions (jti, user_id, expires_at, revoked, created_at)
            VALUES (?, ?, ?, 0, ?)
            """,
            (jti, user_id, expires_at, now_iso),
        )


def get_session_and_user(*, jti: str, user_id: str) -> Optional[tuple[dict, dict]]:
    if USE_SUPABASE:
        sessions = _supabase_request(
            "GET",
            "user_sessions",
            params={"jti": f"eq.{jti}", "user_id": f"eq.{user_id}", "select": "*", "limit": "1"},
        )
        if not sessions:
            return None
        user = get_user_by_id(user_id)
        if not user:
            return None
        return sessions[0], user

    with get_sqlite_db() as conn:
        row = conn.execute(
            """
            SELECT u.*, s.expires_at AS session_expires_at, s.revoked AS session_revoked
            FROM user_sessions s
            JOIN users u ON u.id = s.user_id
            WHERE s.jti = ? AND s.user_id = ?
            """,
            (jti, user_id),
        ).fetchone()
        if not row:
            return None
        data = dict(row)
        session = {
            "jti": jti,
            "user_id": user_id,
            "expires_at": data.pop("session_expires_at"),
            "revoked": bool(data.pop("session_revoked")),
        }
        return session, data


def revoke_session(jti: str) -> None:
    if USE_SUPABASE:
        _supabase_request(
            "PATCH",
            "user_sessions",
            params={"jti": f"eq.{jti}"},
            json_body={"revoked": True},
        )
        return

    with get_sqlite_db() as conn:
        conn.execute("UPDATE user_sessions SET revoked = 1 WHERE jti = ?", (jti,))


def get_all_cms_state() -> dict[str, Any]:
    """Return all persisted CMS state entries keyed by section name."""
    if USE_SUPABASE:
        try:
            rows = _supabase_request(
                "GET",
                "cms_state",
                params={"select": "key,value"},
            ) or []
            return {row["key"]: row["value"] for row in rows}
        except RuntimeError:
            return {}

    with get_sqlite_db() as conn:
        rows = conn.execute("SELECT key, value FROM cms_state").fetchall()
        out: dict[str, Any] = {}
        for row in rows:
            try:
                out[row["key"]] = json.loads(row["value"])
            except Exception:
                pass
        return out


def set_cms_state(key: str, value: Any) -> None:
    """Upsert a CMS state section by key into SQLite or Supabase."""
    now_iso = datetime.now(timezone.utc).isoformat()
    if USE_SUPABASE:
        _supabase_request(
            "POST",
            "cms_state",
            params={"on_conflict": "key"},
            json_body={"key": key, "value": value, "updated_at": now_iso},
            prefer="resolution=merge-duplicates,return=minimal",
        )
        return

    with get_sqlite_db() as conn:
        conn.execute(
            """
            INSERT INTO cms_state (key, value, updated_at)
            VALUES (?, ?, ?)
            ON CONFLICT(key) DO UPDATE SET
                value = excluded.value,
                updated_at = excluded.updated_at
            """,
            (key, json.dumps(value), now_iso),
        )


def init_db() -> None:
    """Initialize database schema (SQLite) and seed the initial Super Admin account."""
    if not USE_SUPABASE:
        with get_sqlite_db() as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS users (
                    id TEXT PRIMARY KEY,
                    full_name TEXT NOT NULL,
                    email TEXT NOT NULL UNIQUE,
                    mobile TEXT DEFAULT '',
                    password_hash TEXT NOT NULL,
                    role TEXT NOT NULL DEFAULT 'user',
                    profile_data TEXT NOT NULL DEFAULT '{}',
                    is_active INTEGER NOT NULL DEFAULT 1,
                    created_at TEXT NOT NULL
                )
                """
            )
            cols = {row["name"] for row in conn.execute("PRAGMA table_info(users)").fetchall()}
            if "profile_data" not in cols:
                conn.execute("ALTER TABLE users ADD COLUMN profile_data TEXT NOT NULL DEFAULT '{}'")
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS user_sessions (
                    jti TEXT PRIMARY KEY,
                    user_id TEXT NOT NULL,
                    expires_at TEXT NOT NULL,
                    revoked INTEGER NOT NULL DEFAULT 0,
                    created_at TEXT NOT NULL,
                    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS cms_state (
                    key TEXT PRIMARY KEY,
                    value TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                )
                """
            )

    try:
        existing_super_admin = get_user_by_email(SUPER_ADMIN_EMAIL)
        if not existing_super_admin:
            create_user(
                user_id=f"usr_super_admin_{uuid.uuid4().hex[:8]}",
                full_name=SUPER_ADMIN_NAME,
                email=SUPER_ADMIN_EMAIL,
                mobile=SUPER_ADMIN_MOBILE,
                password_hash=hash_password(SUPER_ADMIN_PASSWORD),
                role="super_admin",
            )
    except Exception as exc:
        print(f"[WARN] Database startup seed skipped: {exc}")
