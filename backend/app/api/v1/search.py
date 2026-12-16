from fastapi import APIRouter, Depends, Query
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.models import EvidenceItem, Profile, Project, User, VerifiedSkill
from app.schemas.schemas import APIResponse

router = APIRouter(prefix="/search", tags=["Search"])


@router.get("/")
def global_search(q: str = Query(..., min_length=1), db: Session = Depends(get_db)):
    term = f"%{q.strip()}%"

    users = (
        db.query(User)
        .join(Profile)
        .filter(User.is_deleted == False, User.is_email_verified == True, or_(
            User.username.ilike(term), User.full_name.ilike(term),
            Profile.college.ilike(term), Profile.career_goal.ilike(term),
        ))
        .limit(10).all()
    )

    skills = db.query(VerifiedSkill).filter(VerifiedSkill.skill_name.ilike(term)).limit(10).all()
    projects = db.query(Project).filter(Project.is_deleted == False, or_(
        Project.title.ilike(term), Project.description.ilike(term),
    )).limit(10).all()
    evidence = db.query(EvidenceItem).filter(EvidenceItem.is_deleted == False, or_(
        EvidenceItem.title.ilike(term), EvidenceItem.description.ilike(term),
    )).limit(10).all()

    return APIResponse(data={
        "people": [{"username": u.username, "full_name": u.full_name, "type": "person"} for u in users],
        "skills": [{"name": s.skill_name, "user_id": s.user_id, "type": "skill"} for s in skills],
        "projects": [{"id": p.id, "title": p.title, "user_id": p.user_id, "type": "project"} for p in projects],
        "evidence": [{"id": e.id, "title": e.title, "user_id": e.user_id, "type": "evidence"} for e in evidence],
    })
