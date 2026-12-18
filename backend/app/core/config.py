from functools import lru_cache
from pathlib import Path
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict


PROJECT_ROOT = Path(__file__).resolve().parents[3]


class Settings(BaseSettings):
    # The backend may be started from backend/ during local development, while
    # Docker passes env vars directly. Resolve the repository .env explicitly
    # so both paths use the same OAuth configuration.
    model_config = SettingsConfigDict(env_file=PROJECT_ROOT / ".env", env_file_encoding="utf-8", extra="ignore")

    PROJECT_NAME: str = "Pramaan"
    API_V1_STR: str = "/api/v1"
    ENVIRONMENT: str = "development"
    LOG_LEVEL: str = "INFO"

    SECRET_KEY: str = "change-me-in-production-use-openssl-rand-hex-64"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    DATABASE_URL: str = f"sqlite:///{(PROJECT_ROOT / 'backend' / 'pramaan.db').resolve().as_posix()}"
    REDIS_URL: str = "redis://localhost:6379/0"
    CELERY_BROKER_URL: str = "redis://localhost:6379/1"
    CELERY_RESULT_BACKEND: str = "redis://localhost:6379/2"

    S3_ENDPOINT: str = "http://localhost:9000"
    S3_EXTERNAL_ENDPOINT: str = "http://localhost:9000"
    S3_ACCESS_KEY: str = "pramaan_minio"
    S3_SECRET_KEY: str = "pramaan_minio_secret"
    S3_BUCKET: str = "pramaan-uploads"
    S3_PUBLIC_BUCKET: str = "pramaan-public"
    S3_REGION: str = "us-east-1"
    # Bucket for intentionally public assets such as profile photos.
    S3_PUBLIC_BUCKET_URL: str = "http://localhost:9000/pramaan-public"

    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""
    EMAIL_FROM: str = "noreply@pramaan.ai"
    FRONTEND_URL: str = "http://localhost:3000"
    BACKEND_URL: str = "http://localhost:8000"
    SUPABASE_URL: str = ""
    SUPABASE_SERVICE_ROLE_KEY: str = ""
    SUPABASE_ANON_KEY: str = ""

    GOOGLE_CLIENT_ID: str = ""
    GOOGLE_CLIENT_SECRET: str = ""
    GITHUB_CLIENT_ID: str = ""
    GITHUB_CLIENT_SECRET: str = ""

    CORS_ORIGINS: List[str] = ["http://localhost:3000", "http://127.0.0.1:3000"]

    MAX_UPLOAD_SIZE_MB: int = 50
    ALLOWED_UPLOAD_EXTENSIONS: List[str] = [
        ".jpg", ".jpeg", ".png", ".gif",
        ".pdf", ".txt", ".zip", ".docx", ".pptx",
        ".mp4",
    ]

    USERNAME_CHANGE_COOLDOWN_DAYS: int = 90
    EVIDENCE_RESTORE_DAYS: int = 30

    # ─── Local LLM ──────────────────────────────────────────────
    # LLM_PROVIDER selects the client; "ollama" is the recommended default
    # for running any model locally. "openai" (or any OpenAI-compatible
    # endpoint) is supported too, so any model can be plugged in.
    LLM_PROVIDER: str = "ollama"
    # Ollama exposes an OpenAI-compatible API at http://localhost:11434/v1
    # (LLM_BASE_URL must end with /v1 for the OpenAI SDK).
    LLM_BASE_URL: str = "http://localhost:11434/v1"
    LLM_API_KEY: str = "ollama"
    LLM_MODEL: str = "llama3.1"
    LLM_EMBEDDING_MODEL: str = "nomic-embed-text"
    LLM_TEMPERATURE: float = 0.2
    LLM_TIMEOUT_SECONDS: int = 120
    LLM_MAX_TOKENS: int = 1024
    # Hard-disables all LLM calls (agents fall back to deterministic logic).
    LLM_ENABLED: bool = True

    def validate_production_settings(self) -> None:
        if self.ENVIRONMENT.lower() == "production" and self.SECRET_KEY.startswith("change-me"):
            raise RuntimeError("SECRET_KEY must be set to a secure value in production.")


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
