from typing import Generator, Optional

from fastapi import Depends, Header
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.exceptions import forbidden, unauthorized
from app.core.security import verify_access_token
from app.models import User


def get_current_user_optional(
    authorization: Optional[str] = Header(None),
    db: Session = Depends(get_db),
) -> Optional[User]:
    if not authorization or not authorization.startswith("Bearer "):
        return None
    token = authorization.split(" ", 1)[1]
    username = verify_access_token(token)
    if not username:
        return None
    return db.query(User).filter(User.username == username, User.is_deleted == False).first()


def get_current_user(
    user: Optional[User] = Depends(get_current_user_optional),
) -> User:
    if not user:
        raise unauthorized()
    if not user.is_active:
        raise forbidden("Account is deactivated")
    return user


def require_email_verified(user: User = Depends(get_current_user)) -> User:
    if not user.is_email_verified:
        raise forbidden("Email verification required. Please verify your email to access the dashboard.")
    return user


def require_role(*roles: str):
    def checker(user: User = Depends(require_email_verified)) -> User:
        if user.role not in roles:
            raise forbidden(f"This action requires one of roles: {', '.join(roles)}")
        return user

    return checker


RequireRecruiter = Depends(require_role("recruiter", "administrator"))
RequireAdmin = Depends(require_role("administrator"))
