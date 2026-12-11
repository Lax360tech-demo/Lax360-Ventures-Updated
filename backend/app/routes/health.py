from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, status

from ..db import check_db_connection

router = APIRouter(prefix="/api/health", tags=["Health"])


@router.get("")
def health_check():
    try:
        db_provider = check_db_connection()
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Database connection failed: {exc}",
        )

    return {
        "status": "ok",
        "database": "connected",
        "provider": db_provider,
        "service": "lax360-ventures-backend",
        "runtime": "python-fastapi",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
