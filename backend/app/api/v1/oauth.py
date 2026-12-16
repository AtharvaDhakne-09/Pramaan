import secrets
from hmac import compare_digest
from urllib.parse import urlencode

from fastapi import APIRouter, Depends, Query, Request
from fastapi.responses import RedirectResponse
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.core.config import settings
from app.core.deps import require_role
from app.core.exceptions import bad_request, unauthorized
from app.core.security import verify_access_token
from app.models import ActivityLog, EvidenceItem, Profile, Project, User, VerifiedSkill
from app.schemas.schemas import APIResponse, SupabaseAuthRequest, TokenResponse
from app.services import auth_service, oauth_service

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.get("/oauth/{provider}/login")
def oauth_login(provider: str, request: Request, db: Session = Depends(get_db)):
    if oauth_service.is_development_fallback_enabled(provider):
        user, access, refresh = oauth_service.create_dev_oauth_user(db, provider)
        params = urlencode({
            "access_token": access,
            "refresh_token": refresh,
            "username": user.username,
            "provider": provider,
        })
        return RedirectResponse(f"{settings.FRONTEND_URL}/auth/callback?{params}")

    state = secrets.token_urlsafe(32)
    url = oauth_service.build_authorize_url(provider, state)
    response = RedirectResponse(url)
    response.set_cookie(
        "pramaan_oauth_state", state, max_age=600, httponly=True,
        samesite="lax", secure=settings.ENVIRONMENT.lower() == "production",
    )
    return response


@router.get("/oauth/{provider}/connect")
def oauth_connect(
    provider: str,
    access_token: str,
    db: Session = Depends(get_db),
):
    """Begin OAuth for connecting a platform to the *currently logged-in* user."""
    if not oauth_service.oauth_configured(provider):
        raise bad_request(
            f"{provider.title()} OAuth is not configured. Set its client ID and secret in .env"
        )

    username = verify_access_token(access_token)
    if not username:
        raise unauthorized("Invalid or expired access token.")
    user = db.query(User).filter(User.username == username, User.is_deleted == False).first()
    if not user:
        raise unauthorized("Account not found.")

    state = oauth_service.build_connect_state(user.id)
    url = oauth_service.build_authorize_url(provider, state)
    response = RedirectResponse(url)
    response.set_cookie(
        "pramaan_oauth_state", state, max_age=600, httponly=True,
        samesite="lax", secure=settings.ENVIRONMENT.lower() == "production",
    )
    return response


@router.get("/oauth/{provider}/callback")
async def oauth_callback(
    provider: str, request: Request, code: str = Query(...), state: str = Query(...), db: Session = Depends(get_db),
):
    expected_state = request.cookies.get("pramaan_oauth_state", "")
    if not expected_state or not compare_digest(state, expected_state):
        raise bad_request("OAuth session expired or could not be verified. Please try again.")

    # A connect-state encodes a logged-in user id → this is an account-connect flow.
    connect_user_id = oauth_service.parse_connect_state(state)
    if connect_user_id is not None:
        user = db.query(User).filter(User.id == connect_user_id, User.is_deleted == False).first()
        if not user:
            raise bad_request("Your account no longer exists. Please log in again.")
        profile, token = await oauth_service.exchange_github_token(code)
        oauth_service.connect_oauth_account(db, user, provider, profile, token)
        response = RedirectResponse(f"{settings.FRONTEND_URL}/dashboard/accounts?connected={provider}")
        response.delete_cookie("pramaan_oauth_state")
        return response

    profile = await oauth_service.exchange_code(provider, code)
    user = oauth_service.get_or_create_oauth_user(db, profile, provider)
    access, refresh = oauth_service.issue_tokens(db, user)
    params = f"access_token={access}&refresh_token={refresh}&username={user.username}"
    response = RedirectResponse(f"{settings.FRONTEND_URL}/auth/callback?{params}")
    response.delete_cookie("pramaan_oauth_state")
    return response


@router.get("/oauth/status")
def oauth_status():
    return APIResponse(data={
        "github": oauth_service.oauth_configured("github") or oauth_service.is_development_fallback_enabled("github"),
        "google": oauth_service.oauth_configured("google") or oauth_service.is_development_fallback_enabled("google"),
    })


@router.post("/supabase-login", response_model=TokenResponse)
async def supabase_login(body: SupabaseAuthRequest, db: Session = Depends(get_db)):
    user_data = await oauth_service.verify_supabase_access_token(body.access_token)
    provider = (body.provider or (user_data.get("app_metadata") or {}).get("provider") or "supabase").lower()
    profile = oauth_service.build_supabase_profile(user_data, provider)
    user = oauth_service.get_or_create_oauth_user(db, profile, provider)
    access, refresh = oauth_service.issue_tokens(db, user)
    return TokenResponse(access_token=access, refresh_token=refresh, user=auth_service.user_to_dict(user))
