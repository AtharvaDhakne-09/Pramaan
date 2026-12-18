import re
from datetime import datetime, timedelta, timezone

from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.exceptions import bad_request, conflict, not_found, unauthorized
from app.core.security import (
    create_access_token,
    create_refresh_token_value,
    generate_verification_token,
    get_password_hash,
    hash_token,
    verify_password,
)
from app.models import (
    EmailVerificationToken,
    PasswordResetToken,
    PrivacySettings,
    Profile,
    RefreshToken,
    User,
)
from app.services.activity_service import log_activity
from app.services.email_service import reset_password_email_html, send_email, verification_email_html


USERNAME_RE = re.compile(r"^[a-zA-Z0-9_]{3,20}$")


def validate_username(username: str) -> str:
    clean = username.strip().lower().replace("@", "")
    if not USERNAME_RE.match(clean):
        raise bad_request("Username must be 3-20 characters (letters, numbers, underscores only).")
    return clean


def check_username_available(db: Session, username: str) -> dict:
    clean = validate_username(username)
    existing = db.query(User).filter(User.username == clean, User.is_deleted == False).first()
    if existing:
        return {"available": False, "reason": "Username is already taken."}
    return {"available": True, "reason": "Username is available!"}


def _create_user_profile(db: Session, user: User, data: dict) -> None:
    profile = Profile(
        user_id=user.id,
        bio=data.get("bio"),
        country=data.get("country", "India"),
        location=data.get("location"),
        college=data.get("college"),
        degree=data.get("degree"),
        branch=data.get("branch"),
        grad_year=data.get("grad_year"),
        current_role=data.get("current_role"),
        target_role=data.get("target_role"),
        career_goal=data.get("career_goal"),
        profile_status="incomplete" if not data.get("college") else "complete",
    )
    privacy = PrivacySettings(user_id=user.id)
    db.add(profile)
    db.add(privacy)


def register_user(db: Session, data: dict, ip: str | None = None) -> tuple[User, str, str]:
    clean_username = validate_username(data["username"])
    role = data.get("role", "creator")
    if role not in {"creator", "recruiter"}:
        raise bad_request("Role must be either creator or recruiter.")

    if db.query(User).filter(User.email == data["email"]).first():
        raise conflict("Email is already registered.")
    if db.query(User).filter(User.username == clean_username).first():
        raise conflict("Username is already taken.")

    user = User(
        username=clean_username,
        email=data["email"].lower(),
        hashed_password=get_password_hash(data["password"]),
        full_name=data["full_name"],
        role=role,
        is_email_verified=settings.ENVIRONMENT == "development",
        email_verified_at=datetime.now(timezone.utc) if settings.ENVIRONMENT == "development" else None,
    )
    db.add(user)
    db.flush()
    _create_user_profile(db, user, data)

    verify_token = generate_verification_token()
    db.add(EmailVerificationToken(
        user_id=user.id,
        token_hash=hash_token(verify_token),
        expires_at=datetime.now(timezone.utc) + timedelta(hours=24),
    ))
    db.commit()
    user = db.query(User).filter(User.id == user.id).first()

    access = create_access_token(user.username)
    refresh = _issue_refresh_token(db, user, ip)

    log_activity(db, "user.register", user_id=user.id, ip_address=ip, details={"username": user.username})
    return user, access, refresh, verify_token


async def send_verification_email(user: User, raw_token: str) -> None:
    link = f"{settings.FRONTEND_URL}/verify-email?token={raw_token}"
    await send_email(user.email, "Verify your Pramaan account", verification_email_html(user.full_name, link))


async def resend_verification_email(db: Session, user: User) -> None:
    from app.models import EmailVerificationToken
    token = generate_verification_token()
    db.add(EmailVerificationToken(
        user_id=user.id,
        token_hash=hash_token(token),
        expires_at=datetime.now(timezone.utc) + timedelta(hours=24),
    ))
    db.commit()
    await send_verification_email(user, token)


def verify_email_token(db: Session, token: str) -> User:
    token_hash = hash_token(token)
    row = db.query(EmailVerificationToken).filter(
        EmailVerificationToken.token_hash == token_hash,
        EmailVerificationToken.used == False,
        EmailVerificationToken.expires_at > datetime.now(timezone.utc),
    ).first()
    if not row:
        raise bad_request("Invalid or expired verification token.")
    user = db.query(User).filter(User.id == row.user_id).first()
    if not user:
        raise not_found("User")
    user.is_email_verified = True
    user.email_verified_at = datetime.now(timezone.utc)
    row.used = True
    db.commit()
    log_activity(db, "user.email_verified", user_id=user.id)
    return user


def _issue_refresh_token(db: Session, user: User, ip: str | None = None, user_agent: str | None = None) -> str:
    raw = create_refresh_token_value()
    db.add(RefreshToken(
        user_id=user.id,
        token_hash=hash_token(raw),
        expires_at=datetime.now(timezone.utc) + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS),
        ip_address=ip,
        user_agent=user_agent,
    ))
    db.commit()
    return raw


def login_user(db: Session, identifier: str, password: str, ip: str | None = None, user_agent: str | None = None) -> tuple[User, str, str]:
    clean = identifier.strip().lower().replace("@", "")
    user = db.query(User).filter(
        (User.username == clean) | (User.email == clean),
        User.is_deleted == False,
    ).first()
    if not user or not verify_password(password, user.hashed_password):
        raise unauthorized("Invalid username/email or password.")

    user.last_login_at = datetime.now(timezone.utc)
    db.commit()

    access = create_access_token(user.username)
    refresh = _issue_refresh_token(db, user, ip, user_agent)
    log_activity(db, "user.login", user_id=user.id, ip_address=ip)
    return user, access, refresh


def refresh_access_token(db: Session, refresh_token: str) -> tuple[str, str]:
    token_hash = hash_token(refresh_token)
    row = db.query(RefreshToken).filter(
        RefreshToken.token_hash == token_hash,
        RefreshToken.revoked == False,
    ).first()
    if not row or row.expires_at < datetime.now(timezone.utc):
        raise unauthorized("Invalid or expired refresh token.")

    user = db.query(User).filter(User.id == row.user_id, User.is_deleted == False).first()
    if not user:
        raise unauthorized("User not found.")

    row.revoked = True
    db.commit()
    access = create_access_token(user.username)
    new_refresh = _issue_refresh_token(db, user)
    return access, new_refresh


def logout_user(db: Session, refresh_token: str, user_id: int) -> None:
    token_hash = hash_token(refresh_token)
    row = db.query(RefreshToken).filter(RefreshToken.token_hash == token_hash, RefreshToken.user_id == user_id).first()
    if row:
        row.revoked = True
        db.commit()
    log_activity(db, "user.logout", user_id=user_id)


def verify_email(db: Session, user_id: int) -> User:
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise not_found("User")
    user.is_email_verified = True
    user.email_verified_at = datetime.now(timezone.utc)
    db.query(EmailVerificationToken).filter(EmailVerificationToken.user_id == user.id).update({"used": True})
    db.commit()
    log_activity(db, "user.email_verified", user_id=user.id)
    return user


async def request_password_reset(db: Session, email: str) -> None:
    user = db.query(User).filter(User.email == email.lower(), User.is_deleted == False).first()
    if not user:
        return
    token = generate_verification_token()
    db.add(PasswordResetToken(
        user_id=user.id,
        token_hash=hash_token(token),
        expires_at=datetime.now(timezone.utc) + timedelta(hours=1),
    ))
    db.commit()
    link = f"{settings.FRONTEND_URL}/reset-password?token={token}"
    await send_email(user.email, "Reset your Pramaan password", reset_password_email_html(user.full_name, link))


def reset_password(db: Session, token: str, new_password: str) -> None:
    token_hash = hash_token(token)
    row = db.query(PasswordResetToken).filter(
        PasswordResetToken.token_hash == token_hash,
        PasswordResetToken.used == False,
        PasswordResetToken.expires_at > datetime.now(timezone.utc),
    ).first()
    if not row:
        raise bad_request("Invalid or expired reset token.")

    user = db.query(User).filter(User.id == row.user_id).first()
    if not user:
        raise not_found("User")

    user.hashed_password = get_password_hash(new_password)
    row.used = True
    db.commit()
    log_activity(db, "user.password_reset", user_id=user.id)


def user_to_dict(user: User) -> dict:
    profile = user.profile
    return {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "full_name": user.full_name,
        "role": user.role,
        "is_email_verified": user.is_email_verified,
        "reputation_score": profile.reputation_score if profile else 500,
        "trust_score": profile.trust_score if profile else 95.0,
        "profile_photo": profile.profile_photo if profile else None,
    }
