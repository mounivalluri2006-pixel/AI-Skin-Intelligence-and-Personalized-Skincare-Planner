import os
from pathlib import Path
from typing import List

from dotenv import load_dotenv
from pydantic import ConfigDict
from pydantic_settings import BaseSettings

BASE_DIR = Path(__file__).resolve().parent.parent
ENV_FILE = BASE_DIR / ".env"
if ENV_FILE.exists():
    load_dotenv(dotenv_path=ENV_FILE, override=False)

DEFAULT_SQLITE_URL = f"sqlite:///{(BASE_DIR / 'skincare.db').as_posix()}"
_legacy_uploads = BASE_DIR / "backend" / "uploads"
DEFAULT_UPLOAD_DIR = str(_legacy_uploads if _legacy_uploads.exists() else (BASE_DIR / "uploads"))


class Settings(BaseSettings):
    model_config = ConfigDict(
        env_file=str(ENV_FILE),
        case_sensitive=True,
        extra="ignore",
    )

    PROJECT_NAME: str = "AI Skin Intelligence & Personalized Skincare Planner"
    API_V1_STR: str = "/api"
    ENV: str = os.getenv("ENV", "development")
    TIMEZONE: str = os.getenv("TIMEZONE", "Asia/Kolkata")
    ENABLE_DEMO_LOGIN: bool = os.getenv("ENABLE_DEMO_LOGIN", "false").lower() == "true"

    DATABASE_URL: str = os.getenv("DATABASE_URL") or DEFAULT_SQLITE_URL
    JWT_SECRET: str = os.getenv("JWT_SECRET", "super-secret-skincare-intelligence-key-2026-secure")
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60"))
    REFRESH_TOKEN_EXPIRE_DAYS: int = int(os.getenv("REFRESH_TOKEN_EXPIRE_DAYS", "30"))
    REFRESH_TOKEN_REMEMBER_DAYS: int = int(os.getenv("REFRESH_TOKEN_REMEMBER_DAYS", "90"))
    PASSWORD_RESET_EXPIRE_MINUTES: int = int(os.getenv("PASSWORD_RESET_EXPIRE_MINUTES", "30"))
    COOKIE_SECURE: bool = os.getenv("COOKIE_SECURE", "false").lower() == "true"

    # Initial development account passwords (loaded from backend/.env, never exposed to frontend)
    ELENA_PASSWORD: str = os.getenv("ELENA_PASSWORD", "")
    SOPHIA_PASSWORD: str = os.getenv("SOPHIA_PASSWORD", "")
    MARCUS_PASSWORD: str = os.getenv("MARCUS_PASSWORD", "")
    SARAH_PASSWORD: str = os.getenv("SARAH_PASSWORD", "")

    MODEL_PATH: str = os.getenv("MODEL_PATH", str(BASE_DIR / "models" / "skin_model" / "skin_model.h5"))
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        "http://127.0.0.1:3000",
    ]
    UPLOAD_DIR: str = os.getenv("UPLOAD_DIR") or DEFAULT_UPLOAD_DIR


settings = Settings()

# Normalize relative sqlite:///./skincare.db to backend root so CWD never switches DBs
if settings.DATABASE_URL == "sqlite:///./skincare.db":
    settings.DATABASE_URL = DEFAULT_SQLITE_URL

# Normalize relative UPLOAD_DIR if pointing to backend/uploads
if settings.UPLOAD_DIR == "backend/uploads" and _legacy_uploads.exists():
    settings.UPLOAD_DIR = str(_legacy_uploads)

os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
