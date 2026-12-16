from datetime import datetime, timezone

from fastapi import APIRouter, Depends, File, Form, UploadFile
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_email_verified
from app.models import Achievement, User
from app.schemas.schemas import APIResponse
from app.services.s3_service import get_s3_service
import io

router = APIRouter(prefix="/achievements", tags=["Achievements"])


@router.get("/me")
def list_achievements(user: User = Depends(require_email_verified), db: Session = Depends(get_db)):
    items = db.query(Achievement).filter(Achievement.user_id == user.id, Achievement.is_deleted == False).order_by(Achievement.created_at.desc()).all()
    return APIResponse(data=[{
        "id": a.id, "title": a.title, "description": a.description,
        "event_name": a.event_name, "organizer": a.organizer,
        "location": a.location, "event_date": a.event_date.isoformat() if a.event_date else None,
        "photo_key": a.photo_key, "certificate_key": a.certificate_key,
    } for a in items])


@router.post("/")
async def create_achievement(
    title: str = Form(...),
    description: str = Form(""),
    event_name: str = Form(""),
    organizer: str = Form(""),
    location: str = Form(""),
    photo: UploadFile | None = File(None),
    certificate: UploadFile | None = File(None),
    user: User = Depends(require_email_verified),
    db: Session = Depends(get_db),
):
    achievement = Achievement(
        user_id=user.id, title=title, description=description,
        event_name=event_name, organizer=organizer, location=location,
        created_by=user.id,
    )
    s3 = get_s3_service()
    if photo and photo.filename:
        content = await photo.read()
        r = s3.upload_file(io.BytesIO(content), photo.filename, photo.content_type or "image/jpeg", f"achievements/{user.username}")
        achievement.photo_key = r["key"]
    if certificate and certificate.filename:
        content = await certificate.read()
        r = s3.upload_file(io.BytesIO(content), certificate.filename, certificate.content_type or "application/pdf", f"achievements/{user.username}")
        achievement.certificate_key = r["key"]

    db.add(achievement)
    db.commit()
    db.refresh(achievement)
    return APIResponse(message="Achievement created", data={"id": achievement.id, "title": achievement.title})


@router.delete("/{achievement_id}")
def delete_achievement(achievement_id: int, user: User = Depends(require_email_verified), db: Session = Depends(get_db)):
    a = db.query(Achievement).filter(Achievement.id == achievement_id, Achievement.user_id == user.id).first()
    if a:
        a.is_deleted = True
        a.deleted_at = datetime.now(timezone.utc)
        db.commit()
    return APIResponse(message="Achievement deleted")
