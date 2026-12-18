from contextlib import asynccontextmanager
import httpx
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .core.config import CORS_ORIGINS, CORS_ORIGIN_REGEX
from .db import init_db
from .routes.auth import router as auth_router
from .routes.cms import router as cms_router
from .routes.demo_requests import router as demo_requests_router
from .routes.health import router as health_router
from .routes.privacy import router as privacy_router
from .routes.privacy_admin import router as privacy_admin_router


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    yield


app = FastAPI(
    title="LAX360 Ventures API",
    version="1.0.0",
    lifespan=lifespan,
)


@app.exception_handler(RuntimeError)
async def runtime_error_handler(_request: Request, exc: RuntimeError):
    return JSONResponse(status_code=503, content={"detail": str(exc)})


@app.exception_handler(httpx.HTTPError)
async def httpx_error_handler(_request: Request, exc: httpx.HTTPError):
    return JSONResponse(
        status_code=503,
        content={"detail": f"Database connection error: {exc}"},
    )

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_origin_regex=CORS_ORIGIN_REGEX,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router)
app.include_router(auth_router)
app.include_router(cms_router)
app.include_router(demo_requests_router)
app.include_router(privacy_router)
app.include_router(privacy_admin_router)

@app.get("/")
def root():
    return {
        "message": "LAX360 Ventures API is running",
        "status": "success",
        "database": "Supabase"
    }
