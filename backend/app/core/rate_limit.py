"""Simple in-memory rate limiter (use Redis in high-traffic production)."""
import time
from collections import defaultdict
from fastapi import Request
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware

from app.core.config import settings


class RateLimitMiddleware(BaseHTTPMiddleware):
    def __init__(self, app, requests_per_minute: int = 120):
        super().__init__(app)
        self.limit = requests_per_minute
        self.hits: dict[str, list[float]] = defaultdict(list)

    async def dispatch(self, request: Request, call_next):
        if settings.ENVIRONMENT == "development":
            return await call_next(request)

        key = request.client.host if request.client else "unknown"
        now = time.time()
        window = self.hits[key]
        self.hits[key] = [t for t in window if now - t < 60]

        if len(self.hits[key]) >= self.limit:
            return JSONResponse(
                status_code=429,
                content={"success": False, "code": "RATE_LIMIT", "message": "Too many requests. Please retry in a minute."},
            )

        self.hits[key].append(now)
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        return response
