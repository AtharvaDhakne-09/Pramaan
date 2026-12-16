from datetime import datetime, timezone

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_email_verified
from app.models import Notification, User
from app.schemas.schemas import APIResponse, NotificationResponse

router = APIRouter(prefix="/notifications", tags=["Notifications"])


@router.get("/")
def list_notifications(user: User = Depends(require_email_verified), db: Session = Depends(get_db)):
    items = db.query(Notification).filter(Notification.user_id == user.id).order_by(Notification.created_at.desc()).limit(50).all()
    unread = db.query(Notification).filter(Notification.user_id == user.id, Notification.is_read == False).count()
    return APIResponse(data={
        "items": [NotificationResponse.model_validate(n) for n in items],
        "unread_count": unread,
    })


@router.post("/{notification_id}/read")
def mark_read(notification_id: int, user: User = Depends(require_email_verified), db: Session = Depends(get_db)):
    n = db.query(Notification).filter(Notification.id == notification_id, Notification.user_id == user.id).first()
    if n:
        n.is_read = True
        n.read_at = datetime.now(timezone.utc)
        db.commit()
    return APIResponse(message="Marked as read")


@router.post("/read-all")
def mark_all_read(user: User = Depends(require_email_verified), db: Session = Depends(get_db)):
    db.query(Notification).filter(Notification.user_id == user.id, Notification.is_read == False).update(
        {"is_read": True, "read_at": datetime.now(timezone.utc)}
    )
    db.commit()
    return APIResponse(message="All notifications marked as read")
