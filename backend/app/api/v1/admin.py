from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.core.deps import RequireAdmin
from app.models import ActivityLog, EvidenceItem, User
from app.schemas.schemas import APIResponse

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/stats")
def admin_stats(db: Session = Depends(get_db), _admin: User = RequireAdmin):
    return APIResponse(data={
        "total_users": db.query(User).filter(User.is_deleted == False).count(),
        "creators": db.query(User).filter(User.role == "creator", User.is_deleted == False).count(),
        "recruiters": db.query(User).filter(User.role == "recruiter", User.is_deleted == False).count(),
        "evidence_items": db.query(EvidenceItem).filter(EvidenceItem.is_deleted == False).count(),
        "pending_evidence": db.query(EvidenceItem).filter(
            EvidenceItem.verification_status == "pending", EvidenceItem.is_deleted == False,
        ).count(),
    })


@router.get("/users")
def list_users(db: Session = Depends(get_db), _admin: User = RequireAdmin):
    users = db.query(User).filter(User.is_deleted == False).options(joinedload(User.profile)).limit(100).all()
    return APIResponse(data=[{
        "id": u.id, "username": u.username, "email": u.email,
        "full_name": u.full_name, "role": u.role,
        "is_active": u.is_active, "is_email_verified": u.is_email_verified,
        "reputation_score": u.profile.reputation_score if u.profile else 0,
        "created_at": u.created_at.isoformat() if u.created_at else None,
    } for u in users])


@router.get("/activity")
def recent_activity(db: Session = Depends(get_db), _admin: User = RequireAdmin):
    logs = db.query(ActivityLog).order_by(ActivityLog.created_at.desc()).limit(50).all()
    return APIResponse(data=[{
        "action": l.action, "user_id": l.user_id,
        "resource_type": l.resource_type, "resource_id": l.resource_id,
        "created_at": l.created_at.isoformat() if l.created_at else None,
        "details": l.details,
    } for l in logs])
