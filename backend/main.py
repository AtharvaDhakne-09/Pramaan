from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.core.database import Base, engine
from app.core.logging import logger
from app.core.rate_limit import RateLimitMiddleware
from app.seed.seed_data import seed_database
from app.api.v1 import (
    auth, profile, evidence, creator, passport, recruiter,
    notifications, dashboard, health, oauth, search, admin, achievements,
    llm, chatbot,
)

@asynccontextmanager
async def lifespan(app: FastAPI):
    initialize_database()
    yield


app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Pramaan — Don't Claim. Prove.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)
settings.validate_production_settings()


def initialize_database() -> None:
    Base.metadata.create_all(bind=engine)
    if settings.ENVIRONMENT.lower() == "development":
        try:
            seed_database()
        except Exception as exc:  # pragma: no cover - startup fallback
            logger.warning("database_init_failed", error=str(exc))


app.add_middleware(RateLimitMiddleware, requests_per_minute=200)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def log_requests(request: Request, call_next):
    response = await call_next(request)
    logger.info("request", method=request.method, path=request.url.path, status=response.status_code)
    return response


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error("unhandled_error", path=request.url.path, error=str(exc))
    return JSONResponse(
        status_code=500,
        content={"success": False, "code": "INTERNAL_ERROR", "message": "An unexpected error occurred. Please try again."},
    )


API_PREFIX = settings.API_V1_STR
app.include_router(health.router)
app.include_router(auth.router, prefix=API_PREFIX)
app.include_router(oauth.router, prefix=API_PREFIX)
app.include_router(profile.router, prefix=API_PREFIX)
app.include_router(evidence.router, prefix=API_PREFIX)
app.include_router(achievements.router, prefix=API_PREFIX)
app.include_router(creator.accounts_router, prefix=API_PREFIX)
app.include_router(creator.projects_router, prefix=API_PREFIX)
app.include_router(passport.router, prefix=API_PREFIX)
app.include_router(recruiter.router, prefix=API_PREFIX)
app.include_router(notifications.router, prefix=API_PREFIX)
app.include_router(dashboard.router, prefix=API_PREFIX)
app.include_router(search.router, prefix=API_PREFIX)
app.include_router(admin.router, prefix=API_PREFIX)
app.include_router(llm.router, prefix=API_PREFIX)
app.include_router(chatbot.router, prefix=API_PREFIX)


@app.get("/")
def root():
    return {
        "platform": "Pramaan (प्रमाण)",
        "tagline": "Don't Claim. Prove.",
        "docs": "/docs",
        "health": "/health",
    }
