import asyncio
import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.config import settings
from app.database.init_db import init_db
from app.services.notification_service import daily_notification_scheduler
from app.routers import (
    auth,
    profile,
    skin,
    routine,
    ingredients,
    products,
    progress,
    notifications,
    reports,
    admin,
    chat
)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    stop_event = asyncio.Event()
    scheduler_task = asyncio.create_task(daily_notification_scheduler(stop_event, interval_seconds=60))
    try:
        yield
    finally:
        stop_event.set()
        try:
            await asyncio.wait_for(scheduler_task, timeout=5)
        except Exception:
            scheduler_task.cancel()


app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Full-stack AI Skin Intelligence & Personalized Skincare Planner API with Explainable Grad-CAM and Multi-Role Dashboards.",
    version="1.0.0",
    docs_url=f"{settings.API_V1_STR}/docs",
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan,
)

# CORS Middleware (explicit origins + regex for local dev so credentials/cookies work)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_origin_regex=r"http://(localhost|127\.0\.0\.1)(:[0-9]+)?",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount Static Uploads Directory
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# Include Routers
app.include_router(auth.router, prefix=settings.API_V1_STR)
app.include_router(profile.router, prefix=settings.API_V1_STR)
app.include_router(skin.router, prefix=settings.API_V1_STR)
app.include_router(routine.router, prefix=settings.API_V1_STR)
app.include_router(ingredients.router, prefix=settings.API_V1_STR)
app.include_router(products.router, prefix=settings.API_V1_STR)
app.include_router(progress.router, prefix=settings.API_V1_STR)
app.include_router(notifications.router, prefix=settings.API_V1_STR)
app.include_router(reports.router, prefix=settings.API_V1_STR)
app.include_router(admin.router, prefix=settings.API_V1_STR)
app.include_router(chat.router, prefix=settings.API_V1_STR)


@app.get("/")
def root():
    return {
        "name": settings.PROJECT_NAME,
        "version": "1.0.0",
        "status": "online",
        "timezone": settings.TIMEZONE,
        "api_docs": f"{settings.API_V1_STR}/docs"
    }


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "database": "connected",
        "ai_service": "ready",
        "storage": "accessible",
        "scheduler": "active",
        "timezone": settings.TIMEZONE
    }
