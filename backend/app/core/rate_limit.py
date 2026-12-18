from collections import defaultdict, deque
import time
from fastapi import HTTPException, Request, status

_REQUEST_BUCKETS: dict[str, deque[float]] = defaultdict(deque)


def enforce_rate_limit(
    request: Request,
    *,
    bucket_name: str,
    max_requests: int = 30,
    window_seconds: int = 60,
) -> None:
    """In-memory sliding-window rate limiter keyed by client IP and bucket."""
    client_ip = request.client.host if request.client else "unknown"
    key = f"{bucket_name}:{client_ip}"
    now = time.monotonic()
    q = _REQUEST_BUCKETS[key]

    while q and (now - q[0]) > window_seconds:
        q.popleft()

    if len(q) >= max_requests:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many requests. Please wait a moment and try again.",
        )

    q.append(now)
