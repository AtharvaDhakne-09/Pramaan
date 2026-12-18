from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator
from typing import Any, Literal, Optional
from datetime import datetime
from urllib.parse import urlsplit


# ─── Common ───────────────────────────────────────────────────
class APIResponse(BaseModel):
    success: bool = True
    message: str = "OK"
    data: Any = None


# ─── Auth ─────────────────────────────────────────────────────
class RegisterRequest(BaseModel):
    username: str
    email: EmailStr
    password: str = Field(min_length=8)
    full_name: str
    role: Literal["creator", "recruiter"] = "creator"
    country: Optional[str] = "India"
    college: Optional[str] = None
    degree: Optional[str] = None
    branch: Optional[str] = None
    grad_year: Optional[int] = None
    career_goal: Optional[str] = None


class LoginRequest(BaseModel):
    username_or_email: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: dict[str, Any]


class RefreshRequest(BaseModel):
    refresh_token: str


class SupabaseAuthRequest(BaseModel):
    access_token: str
    provider: Optional[str] = None


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str = Field(min_length=8)


# ─── Profile ──────────────────────────────────────────────────
class ProfileUpdateRequest(BaseModel):
    full_name: Optional[str] = None
    bio: Optional[str] = None
    country: Optional[str] = None
    location: Optional[str] = None
    college: Optional[str] = None
    degree: Optional[str] = None
    branch: Optional[str] = None
    grad_year: Optional[int] = None
    current_role: Optional[str] = None
    target_role: Optional[str] = None
    career_goal: Optional[str] = None
    experience: Optional[str] = None
    portfolio_url: Optional[str] = None
    contact_email: Optional[str] = None
    social_links: Optional[dict] = None


class PrivacyUpdateRequest(BaseModel):
    passport_visibility: Optional[str] = None
    hidden_evidence: Optional[bool] = None
    hidden_contact: Optional[bool] = None
    show_recruiter_views: Optional[bool] = None


class UsernameChangeRequest(BaseModel):
    username: str


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str = Field(min_length=8)


# ─── Evidence ─────────────────────────────────────────────────
class EvidenceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: Optional[str] = None
    category: str
    source_platform: str
    url: Optional[str] = None
    file_name: Optional[str] = None
    file_size: Optional[int] = None
    mime_type: Optional[str] = None
    thumbnail_key: Optional[str] = None
    verification_status: str
    upload_state: str
    visibility: str
    evidence_metadata: Optional[dict] = None
    created_at: datetime


# ─── Project ──────────────────────────────────────────────────
class ProjectCreateRequest(BaseModel):
    title: str
    description: Optional[str] = None
    repo_url: Optional[str] = None
    deployment_url: Optional[str] = None
    technologies: list[str] = Field(default_factory=list)
    documentation: Optional[str] = None

    @field_validator("repo_url")
    @classmethod
    def validate_repo_url(cls, value: Optional[str]) -> Optional[str]:
        if value is None or not value.strip():
            return None
        parsed = urlsplit(value.strip())
        parts = parsed.path.strip("/").split("/")
        if (
            parsed.scheme != "https"
            or parsed.hostname not in {"github.com", "www.github.com"}
            or parsed.username
            or parsed.password
            or parsed.port is not None
            or parsed.query
            or parsed.fragment
            or len(parts) != 2
        ):
            raise ValueError("Repository URL must be an HTTPS GitHub repository URL.")
        owner, repository = parts
        repository = repository.removesuffix(".git")
        allowed = set("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_.-")
        if not owner or not repository or any(char not in allowed for char in owner + repository):
            raise ValueError("Repository URL must include a valid owner and repository name.")
        return f"https://github.com/{owner}/{repository}"

    @field_validator("deployment_url")
    @classmethod
    def validate_deployment_url(cls, value: Optional[str]) -> Optional[str]:
        if value is None or not value.strip():
            return None
        parsed = urlsplit(value.strip())
        if parsed.scheme not in {"http", "https"} or not parsed.hostname or parsed.username or parsed.password:
            raise ValueError("Deployment URL must be an HTTP or HTTPS URL.")
        return value.strip()


class ProjectResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: Optional[str] = None
    repo_url: Optional[str] = None
    deployment_url: Optional[str] = None
    technologies: list[str] = Field(default_factory=list)
    difficulty: str
    innovation_score: int
    documentation_rating: str
    security_score: int
    complexity_score: int
    ai_summary: Optional[dict] = None


# ─── Connected Account ────────────────────────────────────────
class ConnectAccountRequest(BaseModel):
    platform: str
    handle: str


# ─── Recruiter ────────────────────────────────────────────────
class CompareRequest(BaseModel):
    usernames: list[str] = Field(min_length=2, max_length=5)


class SaveCandidateRequest(BaseModel):
    candidate_username: str
    notes: Optional[str] = None


# ─── Notification ─────────────────────────────────────────────
class NotificationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    type: str
    title: str
    message: str
    link: Optional[str] = None
    is_read: bool
    created_at: datetime
