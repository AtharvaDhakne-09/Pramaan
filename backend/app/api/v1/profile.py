from fastapi import APIRouter, Depends, File, UploadFile
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_email_verified
from app.core.exceptions import bad_request
from app.core.security import get_password_hash, verify_password
from app.models import User
from app.schemas.schemas import (
    APIResponse,
    ChangePasswordRequest,
    PrivacyUpdateRequest,
    ProfileUpdateRequest,
    UsernameChangeRequest,
)
from app.services import profile_service
from app.services.s3_service import get_s3_service

router = APIRouter(prefix="/profile", tags=["Profile"])


@router.get("/me")
def get_my_profile(user: User = Depends(require_email_verified), db: Session = Depends(get_db)):
    return APIResponse(data=profile_service.get_profile(db, user))


@router.put("/me")
def update_my_profile(body: ProfileUpdateRequest, user: User = Depends(require_email_verified), db: Session = Depends(get_db)):
    data = profile_service.update_profile(db, user, body.model_dump(exclude_unset=True))
    return APIResponse(message="Profile updated", data=data)


@router.put("/me/privacy")
def update_privacy(body: PrivacyUpdateRequest, user: User = Depends(require_email_verified), db: Session = Depends(get_db)):
    data = profile_service.update_privacy(db, user, body.model_dump(exclude_unset=True))
    return APIResponse(message="Privacy settings updated", data=data)


@router.put("/me/username")
def change_username(body: UsernameChangeRequest, user: User = Depends(require_email_verified), db: Session = Depends(get_db)):
    user = profile_service.change_username(db, user, body.username)
    return APIResponse(message="Username updated", data={"username": user.username})


@router.post("/me/photo")
async def upload_photo(
    file: UploadFile = File(...),
    user: User = Depends(require_email_verified),
    db: Session = Depends(get_db),
):
    content = await file.read()
    s3 = get_s3_service()
    import io
    result = s3.upload_file(io.BytesIO(content), file.filename or "photo.jpg", file.content_type or "image/jpeg", folder=f"avatars/{user.username}")
    data = profile_service.update_profile_photo(db, user, result["url"])
    return APIResponse(message="Photo uploaded", data=data)


@router.put("/me/password")
def change_password(body: ChangePasswordRequest, user: User = Depends(require_email_verified), db: Session = Depends(get_db)):
    if not verify_password(body.current_password, user.hashed_password):
        raise bad_request("Current password is incorrect.")
    user.hashed_password = get_password_hash(body.new_password)
    db.commit()
    return APIResponse(message="Password changed successfully")


@router.delete("/me")
def delete_account(user: User = Depends(require_email_verified), db: Session = Depends(get_db)):
    from datetime import datetime, timezone
    user.is_deleted = True
    user.deleted_at = datetime.now(timezone.utc)
    user.is_active = False
    db.commit()
    return APIResponse(message="Account scheduled for deletion")
