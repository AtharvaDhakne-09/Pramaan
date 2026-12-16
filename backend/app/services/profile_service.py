from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.exceptions import bad_request, forbidden, not_found
from app.models import Notification, PrivacySettings, Profile, User
from app.services.activity_service import log_activity


def get_profile(db: Session, user: User) -> dict:
    p = user.profile
    privacy = user.privacy_settings
    return {
        "username": user.username,
        "email": user.email,
        "full_name": user.full_name,
        "role": user.role,
        "profile_photo": p.profile_photo if p else None,
        "bio": p.bio if p else None,
        "country": p.country if p else "India",
        "location": p.location if p else None,
        "college": p.college if p else None,
        "degree": p.degree if p else None,
        "branch": p.branch if p else None,
        "grad_year": p.grad_year if p else None,
        "current_role": p.current_role if p else None,
        "target_role": p.target_role if p else None,
        "career_goal": p.career_goal if p else None,
        "experience": p.experience if p else None,
        "portfolio_url": p.portfolio_url if p else None,
        "contact_email": p.contact_email if p else None,
        "social_links": p.social_links if p else {},
        "reputation_score": p.reputation_score if p else 500,
        "trust_score": p.trust_score if p else 95.0,
        "learning_velocity": p.learning_velocity if p else 8.0,
        "profile_status": p.profile_status if p else "incomplete",
        "privacy": {
            "passport_visibility": privacy.passport_visibility if privacy else "public",
            "hidden_evidence": privacy.hidden_evidence if privacy else False,
            "hidden_contact": privacy.hidden_contact if privacy else False,
            "show_recruiter_views": privacy.show_recruiter_views if privacy else True,
        } if privacy else {},
    }


def update_profile(db: Session, user: User, data: dict) -> dict:
    profile = user.profile
    if not profile:
        profile = Profile(user_id=user.id)
        db.add(profile)

    for field in [
        "bio", "country", "location", "college", "degree", "branch",
        "grad_year", "current_role", "target_role", "career_goal",
        "experience", "portfolio_url", "contact_email",
    ]:
        if field in data and data[field] is not None:
            setattr(profile, field, data[field])

    if "social_links" in data and data["social_links"] is not None:
        profile.social_links = data["social_links"]

    if "full_name" in data and data["full_name"]:
        user.full_name = data["full_name"]

    profile.profile_status = "complete" if profile.college and profile.career_goal else "incomplete"
    profile.updated_at = datetime.now(timezone.utc)
    db.commit()
    log_activity(db, "profile.update", user_id=user.id)
    return get_profile(db, user)


def update_privacy(db: Session, user: User, data: dict) -> dict:
    privacy = user.privacy_settings
    if not privacy:
        privacy = PrivacySettings(user_id=user.id)
        db.add(privacy)

    for field in ["passport_visibility", "hidden_evidence", "hidden_contact", "show_recruiter_views"]:
        if field in data:
            setattr(privacy, field, data[field])

    db.commit()
    log_activity(db, "privacy.update", user_id=user.id)
    return get_profile(db, user)


def change_username(db: Session, user: User, new_username: str) -> User:
    from app.services.auth_service import validate_username

    clean = validate_username(new_username)
    if user.username == clean:
        return user

    if user.username_changed_at:
        days_since = (datetime.now(timezone.utc) - user.username_changed_at.replace(tzinfo=timezone.utc)).days
        if days_since < settings.USERNAME_CHANGE_COOLDOWN_DAYS:
            remaining = settings.USERNAME_CHANGE_COOLDOWN_DAYS - days_since
            raise forbidden(f"Username can only be changed every {settings.USERNAME_CHANGE_COOLDOWN_DAYS} days. {remaining} days remaining.")

    existing = db.query(User).filter(User.username == clean).first()
    if existing:
        raise bad_request("Username is already taken.")

    user.username = clean
    user.username_changed_at = datetime.now(timezone.utc)
    db.commit()
    log_activity(db, "profile.username_change", user_id=user.id, details={"new_username": clean})
    return user


def update_profile_photo(db: Session, user: User, photo_url: str) -> dict:
    profile = user.profile
    if not profile:
        profile = Profile(user_id=user.id)
        db.add(profile)
    profile.profile_photo = photo_url
    db.commit()
    log_activity(db, "profile.photo_update", user_id=user.id)
    return get_profile(db, user)


def create_notification(db: Session, user_id: int, type_: str, title: str, message: str, link: str | None = None) -> Notification:
    n = Notification(user_id=user_id, type=type_, title=title, message=message, link=link)
    db.add(n)
    db.commit()
    return n
