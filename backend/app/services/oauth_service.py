import re
import secrets
from datetime import timedelta
from urllib.parse import urlencode

import httpx
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.exceptions import bad_request
from app.core.security import (
    create_access_token,
    create_refresh_token_value,
    decrypt_secret,
    decode_token,
    encrypt_secret,
    get_password_hash,
    hash_token,
)
from app.models import ConnectedAccount, PrivacySettings, Profile, RefreshToken, User
from app.services.auth_service import _issue_refresh_token, user_to_dict
from app.services.activity_service import log_activity
from app.agents.evidence_agent import PLATFORM_URLS


OAUTH_CONFIG = {
    "github": {
        "authorize_url": "https://github.com/login/oauth/authorize",
        "token_url": "https://github.com/login/oauth/access_token",
        "user_url": "https://api.github.com/user",
        "email_url": "https://api.github.com/user/emails",
        "scope": "read:user user:email",
        "client_id": lambda: settings.GITHUB_CLIENT_ID,
        "client_secret": lambda: settings.GITHUB_CLIENT_SECRET,
    },
    "google": {
        "authorize_url": "https://accounts.google.com/o/oauth2/v2/auth",
        "token_url": "https://oauth2.googleapis.com/token",
        "user_url": "https://www.googleapis.com/oauth2/v2/userinfo",
        "scope": "openid email profile",
        "client_id": lambda: settings.GOOGLE_CLIENT_ID,
        "client_secret": lambda: settings.GOOGLE_CLIENT_SECRET,
    },
}


def oauth_configured(provider: str) -> bool:
    cfg = OAUTH_CONFIG.get(provider)
    if not cfg:
        return False
    return bool(cfg["client_id"]() and cfg["client_secret"]())


def is_development_fallback_enabled(provider: str) -> bool:
    return settings.ENVIRONMENT.lower() == "development" and not oauth_configured(provider)


def get_oauth_redirect_uri(provider: str) -> str:
    return f"{settings.BACKEND_URL}{settings.API_V1_STR}/auth/oauth/{provider}/callback"


def build_authorize_url(provider: str, state: str) -> str:
    if not oauth_configured(provider):
        raise bad_request(f"{provider.title()} OAuth is not configured. Set client ID and secret in .env")

    cfg = OAUTH_CONFIG[provider]
    params = {
        "client_id": cfg["client_id"](),
        "redirect_uri": get_oauth_redirect_uri(provider),
        "scope": cfg["scope"],
        "response_type": "code",
        "state": state,
    }
    if provider == "google":
        params["access_type"] = "online"
    return f"{cfg['authorize_url']}?{urlencode(params)}"


def get_dev_oauth_profile(provider: str) -> dict:
    if provider == "github":
        return {
            "email": "github-dev@pramaan.local",
            "full_name": "GitHub Dev User",
            "username_hint": "github_dev_user",
            "avatar": None,
        }
    return {
        "email": "google-dev@pramaan.local",
        "full_name": "Google Dev User",
        "username_hint": "google_dev_user",
        "avatar": None,
    }


def create_dev_oauth_user(db: Session, provider: str) -> tuple[User, str, str]:
    profile = get_dev_oauth_profile(provider)
    user = get_or_create_oauth_user(db, profile, provider)
    access, refresh = issue_tokens(db, user)
    return user, access, refresh


async def _fetch_github_profile(access_token: str) -> dict:
    headers = {"Authorization": f"Bearer {access_token}", "Accept": "application/json"}
    async with httpx.AsyncClient() as client:
        user = (await client.get(OAUTH_CONFIG["github"]["user_url"], headers=headers)).json()
        emails = (await client.get(OAUTH_CONFIG["github"]["email_url"], headers=headers)).json()
    primary = next((e for e in emails if e.get("primary")), emails[0] if emails else None)
    return {
        "email": primary["email"] if primary else f"{user['login']}@users.noreply.github.com",
        "full_name": user.get("name") or user["login"],
        "username_hint": user["login"].lower().replace("-", "_")[:20],
        "avatar": user.get("avatar_url"),
    }


async def _fetch_google_profile(access_token: str) -> dict:
    async with httpx.AsyncClient() as client:
        user = (await client.get(
            OAUTH_CONFIG["google"]["user_url"],
            headers={"Authorization": f"Bearer {access_token}"},
        )).json()
    return {
        "email": user["email"],
        "full_name": user.get("name") or user["email"].split("@")[0],
        "username_hint": user["email"].split("@")[0].lower()[:20],
        "avatar": user.get("picture"),
    }


async def verify_supabase_access_token(access_token: str) -> dict:
    if not settings.SUPABASE_URL or not (settings.SUPABASE_SERVICE_ROLE_KEY or settings.SUPABASE_ANON_KEY):
        raise bad_request("Supabase auth is not configured.")

    api_key = settings.SUPABASE_SERVICE_ROLE_KEY or settings.SUPABASE_ANON_KEY
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"{settings.SUPABASE_URL.rstrip('/')}/auth/v1/user",
            headers={
                "apikey": api_key,
                "Authorization": f"Bearer {access_token}",
            },
        )
    if response.status_code != 200:
        raise bad_request("Unable to verify Supabase session.", {"status_code": response.status_code, "body": response.text})

    payload = response.json()
    user = payload.get("user")
    if not user:
        raise bad_request("Supabase session did not return a user.")
    return user


def build_supabase_profile(user: dict, provider: str) -> dict:
    metadata = user.get("user_metadata") or {}
    email = user.get("email")
    if not email:
        raise bad_request("Supabase user did not include an email address.")

    base_username = (
        metadata.get("user_name")
        or metadata.get("preferred_username")
        or metadata.get("name")
        or metadata.get("full_name")
        or email.split("@")[0]
    )
    username_hint = re.sub(r"[^a-z0-9_]", "", str(base_username).lower())[:20] or "user"
    return {
        "email": email.lower(),
        "full_name": metadata.get("full_name") or metadata.get("name") or email.split("@")[0],
        "username_hint": username_hint,
        "avatar": metadata.get("avatar_url") or metadata.get("picture"),
        "provider": provider,
    }


async def exchange_code(provider: str, code: str) -> dict:
    _, profile = await _exchange_code_with_token(provider, code)
    return profile


async def _exchange_code_with_token(provider: str, code: str) -> tuple[dict, dict]:
    if provider not in OAUTH_CONFIG or not oauth_configured(provider):
        raise bad_request("Unsupported or unconfigured OAuth provider.")
    cfg = OAUTH_CONFIG[provider]
    async with httpx.AsyncClient() as client:
        token_res = await client.post(
            cfg["token_url"],
            headers={"Accept": "application/json"},
            data={
                "client_id": cfg["client_id"](),
                "client_secret": cfg["client_secret"](),
                "code": code,
                "redirect_uri": get_oauth_redirect_uri(provider),
                "grant_type": "authorization_code",
            },
        )
    try:
        token_data = token_res.json()
    except ValueError:
        token_data = {"provider_status": token_res.status_code}
    if "access_token" not in token_data:
        raise bad_request("OAuth token exchange failed.", token_data)

    if provider == "github":
        return token_data, await _fetch_github_profile(token_data["access_token"])
    return token_data, await _fetch_google_profile(token_data["access_token"])


async def exchange_github_token(code: str) -> tuple[dict, str]:
    """Exchange an authorization code and return (profile, access_token)."""
    token_data, profile = await _exchange_code_with_token("github", code)
    return profile, token_data["access_token"]


def _unique_username(db: Session, base: str) -> str:
    clean = re.sub(r"[^a-z0-9_]", "", base.lower())[:20] or "user"
    if len(clean) < 3:
        clean = f"user_{clean}"
    candidate = clean
    n = 1
    while db.query(User).filter(User.username == candidate).first():
        candidate = f"{clean[:16]}_{n}"
        n += 1
    return candidate


def get_or_create_oauth_user(db: Session, profile: dict, provider: str) -> User:
    email = profile["email"].lower()
    user = db.query(User).filter(User.email == email, User.is_deleted == False).first()
    if user:
        return user

    username = _unique_username(db, profile["username_hint"])
    user = User(
        username=username,
        email=email,
        hashed_password=get_password_hash(secrets.token_urlsafe(32)),
        full_name=profile["full_name"],
        role="creator",
        is_email_verified=True,
    )
    db.add(user)
    db.flush()
    db.add(Profile(user_id=user.id, profile_photo=profile.get("avatar"), profile_status="incomplete"))
    db.add(PrivacySettings(user_id=user.id))
    db.commit()
    db.refresh(user)
    log_activity(db, "user.oauth_register", user_id=user.id, details={"provider": provider})
    return user


def issue_tokens(db: Session, user: User) -> tuple[str, str]:
    access = create_access_token(user.username)
    refresh = _issue_refresh_token(db, user)
    return access, refresh


# ─── Account connection (OAuth, distinct from login) ────────────────────

def build_connect_state(user_id: int) -> str:
    """Signed state token that identifies the user performing the connect."""
    return create_access_token(f"connect:{user_id}", expires_delta=timedelta(minutes=10))


def parse_connect_state(state: str) -> int | None:
    """Return the user id encoded in a connect state, or None if invalid."""
    try:
        payload = decode_token(state)
        sub = str(payload.get("sub", ""))
        if payload.get("type") != "access" or not sub.startswith("connect:"):
            return None
        return int(sub.split(":", 1)[1])
    except Exception:  # noqa: BLE001 - invalid/expired state is simply rejected
        return None


def connect_oauth_account(db: Session, user: User, provider: str, profile: dict, access_token: str) -> ConnectedAccount:
    """Store a verified OAuth connection (real handle + encrypted token)."""
    handle = profile["username_hint"]
    url = PLATFORM_URLS.get(provider, "https://{platform}.com/{handle}")
    url = url.format(handle=handle, platform=provider)

    conn = db.query(ConnectedAccount).filter(
        ConnectedAccount.user_id == user.id,
        ConnectedAccount.platform == provider,
    ).first()

    if not conn:
        conn = ConnectedAccount(
            user_id=user.id,
            platform=provider,
            handle=handle,
            url=url,
            is_connected=True,
            sync_status="connected",
            oauth_token_encrypted=encrypt_secret(access_token),
            created_by=user.id,
        )
        db.add(conn)
    else:
        conn.handle = handle
        conn.url = url
        conn.is_connected = True
        conn.sync_status = "connected"
        conn.oauth_token_encrypted = encrypt_secret(access_token)

    db.commit()
    db.refresh(conn)

    from app.tasks.evidence_tasks import sync_connected_platform, sync_connected_platform_logic
    try:
        sync_connected_platform.delay(conn.id)
    except Exception:
        pass
    sync_connected_platform_logic(db, conn.id)
    return conn


def get_github_repos(access_token: str, limit: int = 25) -> list[dict]:
    """Fetch a GitHub user's public repos using their OAuth token."""
    headers = {"Authorization": f"Bearer {access_token}", "Accept": "application/json"}
    with httpx.Client(timeout=15) as client:
        resp = client.get("https://api.github.com/user/repos", headers=headers)
        if resp.status_code != 200:
            return []
        repos = resp.json()
    if not isinstance(repos, list):
        return []
    repos.sort(key=lambda r: r.get("pushed_at") or "", reverse=True)
    return [r for r in repos if not r.get("fork")][:limit]
