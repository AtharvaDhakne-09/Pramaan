from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_email_verified
from app.models import EvidenceItem, Notification, Project, User
from app.schemas.schemas import APIResponse
from app.services import profile_service

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/overview")
def dashboard_overview(user: User = Depends(require_email_verified), db: Session = Depends(get_db)):
    profile = profile_service.get_profile(db, user)
    recent_evidence = (
        db.query(EvidenceItem)
        .filter(EvidenceItem.user_id == user.id, EvidenceItem.is_deleted == False)
        .order_by(EvidenceItem.created_at.desc())
        .limit(5)
        .all()
    )
    recent_projects = (
        db.query(Project)
        .filter(Project.user_id == user.id, Project.is_deleted == False)
        .order_by(Project.created_at.desc())
        .limit(3)
        .all()
    )
    notifications = (
        db.query(Notification)
        .filter(Notification.user_id == user.id)
        .order_by(Notification.created_at.desc())
        .limit(5)
        .all()
    )

    skills = user.verified_skills or []
    insights = []
    if skills:
        top = max(skills, key=lambda s: s.confidence_score)
        insights.append({"type": "strength", "message": f"Strongest verified skill: {top.skill_name} ({top.confidence_score}% confidence)"})
    if len(recent_evidence) == 0:
        insights.append({"type": "action", "message": "Upload your first evidence to start building reputation."})
    if profile.get("career_goal"):
        missing = [s for s in ["Python", "Docker", "AWS"] if not any(s.lower() in sk.skill_name.lower() for sk in skills)]
        if missing:
            insights.append({"type": "gap", "message": f"Consider adding evidence for: {', '.join(missing[:2])} to reach {profile['career_goal']} role."})

    return APIResponse(data={
        "user": profile,
        "reputation_score": profile.get("reputation_score", 500),
        "trust_score": profile.get("trust_score", 95.0),
        "recent_evidence": [{"id": e.id, "title": e.title, "status": e.verification_status, "created_at": e.created_at.isoformat()} for e in recent_evidence],
        "recent_projects": [{"id": p.id, "title": p.title, "technologies": p.technologies} for p in recent_projects],
        "notifications": [{"id": n.id, "title": n.title, "message": n.message, "link": n.link, "is_read": n.is_read} for n in notifications],
        "ai_insights": insights,
    })
