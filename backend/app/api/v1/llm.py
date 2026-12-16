from typing import Optional

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from app.core.deps import require_email_verified
from app.core.config import settings
from app.core.exceptions import bad_request
from app.models import User
from app.schemas.schemas import APIResponse
from app.services import llm_service

router = APIRouter(prefix="/llm", tags=["LLM"])


class ChatMessage(BaseModel):
    role: str = Field(pattern="^(system|user|assistant)$")
    content: str


class ChatRequest(BaseModel):
    messages: list[ChatMessage] = Field(min_length=1)
    model: Optional[str] = None
    temperature: Optional[float] = Field(default=None, ge=0.0, le=2.0)
    max_tokens: Optional[int] = Field(default=None, ge=1, le=4096)


@router.get("/status")
def llm_status(_user: User = Depends(require_email_verified)):
    """Report whether the local LLM is configured and reachable."""
    return APIResponse(data=llm_service.is_available())


@router.post("/chat")
def llm_chat(body: ChatRequest, user: User = Depends(require_email_verified)):
    """Send a chat completion to the configured local LLM."""
    if not llm_service.llm_enabled():
        raise bad_request("LLM is disabled in this deployment.")

    messages = [m.model_dump() for m in body.messages]
    result = llm_service.chat(
        messages,
        model=body.model,
        temperature=body.temperature,
        max_tokens=body.max_tokens,
    )
    if result is None:
        raise bad_request(
            "The local LLM did not respond. Make sure it is running "
            "(e.g. `ollama serve` and `ollama pull llama3.1`) and reachable "
            "at the configured LLM_BASE_URL.",
            {"provider": settings.LLM_PROVIDER, "model": body.model or settings.LLM_MODEL},
        )

    return APIResponse(data={"model": body.model or settings.LLM_MODEL, "content": result})