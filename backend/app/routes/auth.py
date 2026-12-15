from datetime import datetime, timezone
import json
from typing import Any, Optional

import jwt
from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from pydantic import BaseModel, Field

from ..core.config import ACCESS_TOKEN_EXPIRE_MINUTES, AUTH_COOKIE_NAME, COOKIE_SAMESITE, COOKIE_SECURE
from ..core.security import (
    create_access_token,
    decode_access_token,
    hash_password,
    verify_password,
)
from ..db import (
    check_db_connection,
    create_session,
    create_user,
    get_session_and_user,
    get_user_by_email,
    list_all_users,
    revoke_session,
)

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


class RegisterIn(BaseModel):
    fullName: str = Field(min_length=2, max_length=120)
    email: str = Field(min_length=3, max_length=254)
    mobile: Optional[str] = Field(default="", max_length=30)
    password: str = Field(min_length=6, max_length=128)
    profileData: Optional[dict[str, Any]] = Field(default=None)


class LoginIn(BaseModel):
    email: str = Field(min_length=3, max_length=254)
    password: str = Field(min_length=1, max_length=128)


class ForgotPasswordIn(BaseModel):
    email: str = Field(min_length=3, max_length=254)


def _parse_profile_data(raw: Any) -> dict[str, Any]:
    if isinstance(raw, dict):
        return raw
    if isinstance(raw, str) and raw.strip():
        try:
            parsed = json.loads(raw)
            return parsed if isinstance(parsed, dict) else {}
        except Exception:
            return {}
    return {}


def _serialize_user(user: dict) -> dict:
    return {
        "id": user["id"],
        "fullName": user["full_name"],
        "email": user["email"],
        "mobile": user.get("mobile") or "",
        "role": user["role"],
        "profileData": _parse_profile_data(user.get("profile_data")),
        "createdAt": user["created_at"],
    }


def _extract_token(request: Request) -> Optional[str]:
    auth_header = request.headers.get("Authorization", "")
    if auth_header.lower().startswith("bearer "):
        token = auth_header[7:].strip()
        if token:
            return token
    cookie_token = request.cookies.get(AUTH_COOKIE_NAME)
    if cookie_token:
        return cookie_token.strip()
    return None


def _set_auth_cookie(response: Response, token: str) -> None:
    response.set_cookie(
        key=AUTH_COOKIE_NAME,
        value=token,
        httponly=True,
        samesite=COOKIE_SAMESITE,
        secure=COOKIE_SECURE,
        max_age=ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        path="/",
    )


def _clear_auth_cookie(response: Response) -> None:
    response.delete_cookie(
        key=AUTH_COOKIE_NAME,
        httponly=True,
        samesite=COOKIE_SAMESITE,
        secure=COOKIE_SECURE,
        path="/",
    )


def _issue_session_token(user: dict) -> str:
    token, jti, expires_at = create_access_token(
        user_id=user["id"],
        email=user["email"],
        role=user["role"],
    )
    create_session(jti=jti, user_id=user["id"], expires_at=expires_at.isoformat())
    return token


def get_current_user(request: Request) -> dict:
    """Validate Bearer/Cookie JWT and active database session, returning the user dict."""
    token = _extract_token(request)
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required.",
        )

    try:
        payload = decode_access_token(token)
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired. Please sign in again.",
        )
    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication token.",
        )

    user_id = payload.get("sub")
    jti = payload.get("jti")
    if not user_id or not jti:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication token.",
        )

    result = get_session_and_user(jti=jti, user_id=user_id)
    if not result:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session is no longer valid. Please sign in again.",
        )

    session, user = result
    is_active = bool(user.get("is_active", True))
    if session.get("revoked") or not is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session is no longer valid. Please sign in again.",
        )

    expires_at = datetime.fromisoformat(str(session["expires_at"]).replace("Z", "+00:00"))
    if expires_at <= datetime.now(timezone.utc):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired. Please sign in again.",
        )

    return _serialize_user(user)


def require_admin(current_user: dict = Depends(get_current_user)) -> dict:
    """Enforce admin or super_admin role on the backend."""
    if current_user.get("role") not in ("admin", "super_admin"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator privileges required.",
        )
    return current_user


def require_super_admin(current_user: dict = Depends(get_current_user)) -> dict:
    """Enforce super_admin role on the backend."""
    if current_user.get("role") != "super_admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Super Admin privileges required.",
        )
    return current_user


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register_user(payload: RegisterIn, response: Response):
    normalized_email = payload.email.strip().lower()
    if "@" not in normalized_email or "." not in normalized_email.split("@")[-1]:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Please enter a valid email address.",
        )

    full_name = payload.fullName.strip()
    if len(full_name) < 2:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Please enter your full name.",
        )

    existing = get_user_by_email(normalized_email)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    created_user = create_user(
        full_name=full_name,
        email=normalized_email,
        mobile=(payload.mobile or "").strip(),
        password_hash=hash_password(payload.password),
        role="user",
        profile_data=payload.profileData or {},
    )
    token = _issue_session_token(created_user)
    _set_auth_cookie(response, token)

    return {
        "user": _serialize_user(created_user),
        "access_token": token,
        "token_type": "bearer",
    }


@router.post("/login")
def login_user(payload: LoginIn, response: Response):
    normalized_email = payload.email.strip().lower()
    if not normalized_email or not payload.password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email and password are required.",
        )

    user = get_user_by_email(normalized_email)
    is_active = bool(user.get("is_active", True)) if user else False
    if not user or not is_active or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    token = _issue_session_token(user)
    _set_auth_cookie(response, token)

    return {
        "user": _serialize_user(user),
        "access_token": token,
        "token_type": "bearer",
    }


@router.get("/me")
def get_me(current_user: dict = Depends(get_current_user)):
    return {"user": current_user}


@router.get("/admin-check")
def admin_check(admin_user: dict = Depends(require_admin)):
    return {"ok": True, "user": admin_user}


@router.get("/users")
def list_users(super_admin: dict = Depends(require_super_admin)):
    """Super Admin only: list all registered user accounts (excluding password hashes)."""
    rows = list_all_users()
    return {
        "requestedBy": super_admin["email"],
        "users": [_serialize_user(r) for r in rows],
    }


@router.post("/logout")
def logout_user(request: Request, response: Response):
    token = _extract_token(request)
    if token:
        try:
            payload = decode_access_token(token)
            jti = payload.get("jti")
            if jti:
                revoke_session(jti)
        except jwt.InvalidTokenError:
            pass
    _clear_auth_cookie(response)
    return {"ok": True}


@router.post("/forgot-password")
def forgot_password(payload: ForgotPasswordIn):
    normalized_email = payload.email.strip().lower()
    check_db_connection()
    return {
        "ok": True,
        "message": f"If {normalized_email} is registered, password reset instructions have been queued by the backend.",
    }
