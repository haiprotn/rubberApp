from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware

from app.core.config import settings
from app.core.database import init_db
from app.api.routes import (
    auth_router, user_router,
    sp_router, qc_router, hc_router, kh_router,
    hd_router, lh_router,
    can_router, ho_router, thung_router, lo_router,
    kho_router, report_router, settings_router,
    vu_router, vattu_router,
)
from app.services.seed import seed_initial_data


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    await seed_initial_data()
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
    lifespan=lifespan,
)

app.add_middleware(GZipMiddleware, minimum_size=1000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

PREFIX = "/api"
app.include_router(auth_router,     prefix=PREFIX)
app.include_router(user_router,     prefix=PREFIX)
app.include_router(sp_router,       prefix=PREFIX)
app.include_router(qc_router,       prefix=PREFIX)
app.include_router(hc_router,       prefix=PREFIX)
app.include_router(kh_router,       prefix=PREFIX)
app.include_router(hd_router,       prefix=PREFIX)
app.include_router(lh_router,       prefix=PREFIX)
app.include_router(can_router,      prefix=PREFIX)
app.include_router(ho_router,       prefix=PREFIX)
app.include_router(thung_router,    prefix=PREFIX)
app.include_router(lo_router,       prefix=PREFIX)
app.include_router(kho_router,      prefix=PREFIX)
app.include_router(report_router,   prefix=PREFIX)
app.include_router(settings_router, prefix=PREFIX)
app.include_router(vu_router,       prefix=PREFIX)
app.include_router(vattu_router,    prefix=PREFIX)


@app.get("/api/health")
async def health():
    return {"status": "ok", "version": settings.APP_VERSION}
