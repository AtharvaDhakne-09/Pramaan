from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.core.exceptions import bad_request
from app.core.security import verify_access_token
from app.models import User
from app.schemas.schemas import (
    APIResponse,
    ForgotPasswordRequest,
    LoginRequest,
    RefreshRequest,
    RegisterRequest,
    ResetPasswordRequest,
    TokenResponse,
)
from app.services import auth_service

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.get("/check-username/{username}")
def check_username(username: str, db: Session = Depends(get_db)):
    return auth_service.check_username_available(db, username)


@router.post("/register", response_model=TokenResponse)
async def register(body: RegisterRequest, request: Request, db: Session = Depends(get_db)):
    user, access, refresh, verify_token = auth_service.register_user(db, body.model_dump(), ip=request.client.host if request.client else None)
    await auth_service.send_verification_email(user, verify_token)
    return TokenResponse(access_token=access, refresh_token=refresh, user=auth_service.user_to_dict(user))


@router.post("/verify-email")
def verify_email_token(body: dict, db: Session = Depends(get_db)):
    token = body.get("token")
    if not token:
        raise bad_request("Token required")
    user = auth_service.verify_email_token(db, token)
    return APIResponse(message="Email verified successfully", data=auth_service.user_to_dict(user))


@router.post("/resend-verification")
async def resend_verification(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if user.is_email_verified:
        return APIResponse(message="Email already verified")
    await auth_service.resend_verification_email(db, user)
    return APIResponse(message="Verification email sent")


@router.post("/login", response_model=TokenResponse)
def login(body: LoginRequest, request: Request, db: Session = Depends(get_db)):
    user, access, refresh = auth_service.login_user(
        db, body.username_or_email, body.password,
        ip=request.client.host if request.client else None,
        user_agent=request.headers.get("user-agent"),
    )
    return TokenResponse(access_token=access, refresh_token=refresh, user=auth_service.user_to_dict(user))


@router.post("/refresh", response_model=TokenResponse)
def refresh(body: RefreshRequest, db: Session = Depends(get_db)):
    access, new_refresh = auth_service.refresh_access_token(db, body.refresh_token)
    username = verify_access_token(access)
    user = db.query(User).filter(User.username == username).first()
    return TokenResponse(access_token=access, refresh_token=new_refresh, user=auth_service.user_to_dict(user))


@router.post("/logout")
def logout(body: RefreshRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    auth_service.logout_user(db, body.refresh_token, user.id)
    return APIResponse(message="Logged out successfully")


@router.post("/verify-email/{user_id}")
def verify_email(user_id: int, db: Session = Depends(get_db)):
    user = auth_service.verify_email(db, user_id)
    return APIResponse(message="Email verified", data=auth_service.user_to_dict(user))


@router.post("/forgot-password")
async def forgot_password(body: ForgotPasswordRequest, db: Session = Depends(get_db)):
    await auth_service.request_password_reset(db, body.email)
    return APIResponse(message="If that email exists, a reset link has been sent.")


@router.post("/reset-password")
def reset_password(body: ResetPasswordRequest, db: Session = Depends(get_db)):
    auth_service.reset_password(db, body.token, body.new_password)
    return APIResponse(message="Password updated successfully")


@router.get("/me")
def get_me(user: User = Depends(get_current_user)):
    return APIResponse(data=auth_service.user_to_dict(user))
