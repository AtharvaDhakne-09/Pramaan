from typing import Optional

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from app.core.deps import get_current_user_optional
from app.core.config import settings
from app.core.exceptions import bad_request
from app.models import User
from app.schemas.schemas import APIResponse
from app.services import llm_service

router = APIRouter(prefix="/chatbot", tags=["Chatbot"])

CHATBOT_SYSTEM_PROMPT = (
    "You are Pramaan Assistant, the helpful AI guide for Pramaan "
    "(प्रमाण) — 'Don't Claim. Prove.' Pramaan is an AI-powered, "
    "evidence-based professional reputation platform where engineers, "
    "researchers and creators upload proof of their work (repos, papers, "
    "certificates, projects) instead of just listing skills.\n\n"
    "Help users understand and use Pramaan:\n"
    "- How the Reputation Score works (evidence -> AI analysis -> deterministic scoring)\n"
    "- How to upload evidence and get it verified\n"
    "- How recruiters find and compare candidates\n"
    "- How public passports work\n"
    "- Best practices for improving their reputation score\n\n"
    "Be concise, friendly and accurate. If you do not know something about "
    "the platform, say so rather than guessing. Keep answers short and "
    "practical."
)


class ChatbotMessage(BaseModel):
    role: str = Field(pattern="^(system|user|assistant)$")
    content: str


class ChatbotRequest(BaseModel):
    messages: list[ChatbotMessage] = Field(min_length=1)


class ChatbotResponse(BaseModel):
    model: str
    content: str


@router.get("/status")
def chatbot_status():
    """Report whether the local LLM is configured and reachable."""
    return APIResponse(data=llm_service.is_available())


@router.post("/chat", response_model=APIResponse)
def chatbot_chat(
    body: ChatbotRequest,
    user: Optional[User] = Depends(get_current_user_optional),
):
    """Run a chat completion with the Pramaan assistant persona on the local LLM."""
    if not llm_service.llm_enabled():
        raise bad_request("The local LLM is disabled in this deployment.")

    context = ""
    if user is not None:
        context = (
            f"\n\nCurrent user: @{user.username} (role: {user.role}). "
            "You may tailor answers to their role when relevant."
        )

    history = []
    for msg in body.messages:
        if msg.role == "system":
            continue
        history.append({"role": msg.role, "content": msg.content})

    messages = [
        {"role": "system", "content": CHATBOT_SYSTEM_PROMPT + context},
        *history[-20:],
    ]

    result = llm_service.chat(
        messages,
        model=settings.LLM_MODEL,
        temperature=0.4,
    )
    if result is None:
        raise bad_request(
            "Pramaan Assistant could not reach the local LLM. Make sure it is "
            "running and that the model is installed "
            "(e.g. `ollama pull llama3:8b`).",
            {"provider": settings.LLM_PROVIDER, "model": settings.LLM_MODEL},
        )

    return APIResponse(
        data=ChatbotResponse(model=settings.LLM_MODEL, content=result).model_dump()
    )
