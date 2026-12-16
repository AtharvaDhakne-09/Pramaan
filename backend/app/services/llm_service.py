"""Local-first LLM service.

Provides a thin, provider-agnostic wrapper around an OpenAI-compatible chat
completions endpoint so that "any model" can be plugged in and run locally.

Default provider is Ollama (http://localhost:11434/v1), but the base URL,
model and API key are all configurable, so the same client also works against
Llama.cpp servers, LM Studio, LocalAI, vLLM, or a hosted OpenAI-compatible API.

Every public method degrades gracefully: if LLM_ENABLED is off, the endpoint
is unreachable, or the request fails, the caller receives ``None`` and falls
back to its deterministic logic. Scores are never assigned by LLM opinion.
"""

from __future__ import annotations

from typing import Any, Sequence

from app.core.config import settings
from app.core.logging import logger


class LLMUnavailableError(Exception):
    """Raised internally when the LLM cannot be reached or returns nothing."""


def _get_client():
    """Create a lazily-imported OpenAI client (keeps import cost low)."""
    from openai import OpenAI

    return OpenAI(
        base_url=settings.LLM_BASE_URL,
        api_key=settings.LLM_API_KEY or "not-needed",
        timeout=settings.LLM_TIMEOUT_SECONDS,
        max_retries=2,
    )


def llm_enabled() -> bool:
    return settings.LLM_ENABLED and bool(settings.LLM_BASE_URL)


def chat(
    messages: Sequence[dict[str, str]],
    model: str | None = None,
    temperature: float | None = None,
    max_tokens: int | None = None,
    response_format: dict | None = None,
) -> str | None:
    """Run a chat completion and return the assistant text (or None on failure)."""
    if not llm_enabled():
        return None

    try:
        client = _get_client()
        kwargs: dict[str, Any] = {
            "model": model or settings.LLM_MODEL,
            "messages": list(messages),
            "temperature": temperature if temperature is not None else settings.LLM_TEMPERATURE,
            "max_tokens": max_tokens or settings.LLM_MAX_TOKENS,
        }
        if response_format:
            kwargs["response_format"] = response_format

        resp = client.chat.completions.create(**kwargs)
        if not resp.choices:
            raise LLMUnavailableError("LLM returned no choices")
        content = resp.choices[0].message.content
        if not content or not content.strip():
            raise LLMUnavailableError("LLM returned empty content")
        return content.strip()
    except Exception as exc:  # noqa: BLE001 - any provider error is non-fatal
        logger.warning("llm_chat_failed", provider=settings.LLM_PROVIDER, model=model, error=str(exc))
        return None


def complete(
    system_prompt: str,
    user_prompt: str,
    model: str | None = None,
    temperature: float | None = None,
    max_tokens: int | None = None,
    response_format: dict | None = None,
) -> str | None:
    """Convenience wrapper around :func:`chat` for single-turn completion."""
    return chat(
        [{"role": "system", "content": system_prompt}, {"role": "user", "content": user_prompt}],
        model=model,
        temperature=temperature,
        max_tokens=max_tokens,
        response_format=response_format,
    )


def is_available() -> dict[str, Any]:
    """Lightweight availability probe. Never raises."""
    if not llm_enabled():
        return {"enabled": False, "available": False, "provider": settings.LLM_PROVIDER, "model": None}

    if settings.LLM_PROVIDER.lower() == "ollama":
        # Ollama has a dedicated health endpoint we can check cheaply.
        try:
            import httpx

            base = settings.LLM_BASE_URL.removesuffix("/v1").removesuffix("/")
            resp = httpx.get(f"{base}/api/tags", timeout=5)
            if resp.status_code == 200:
                models = [m.get("name") for m in resp.json().get("models", [])]
                return {
                    "enabled": True,
                    "available": True,
                    "provider": settings.LLM_PROVIDER,
                    "model": settings.LLM_MODEL,
                    "installed_models": models,
                }
        except Exception:  # noqa: BLE001
            pass

    # Generic OpenAI-compatible probe: a trivial chat completion.
    probe = complete("Reply with exactly: ok", "ping", max_tokens=8)
    return {
        "enabled": True,
        "available": probe is not None,
        "provider": settings.LLM_PROVIDER,
        "model": settings.LLM_MODEL,
    }