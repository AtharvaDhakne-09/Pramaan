from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import (
    Achievement, ConnectedAccount, EvidenceItem, Profile, Project,
    ReputationSnapshot, TimelineEvent, User, VerifiedSkill,
)

router = APIRouter(prefix="/passport", tags=["Public Passport"])


@router.get("/{username}")
def get_public_passport(username: str, db: Session = Depends(get_db)):
    clean = username.strip().lower().replace("@", "")
    user = db.query(User).filter(User.username == clean, User.is_deleted == False).first()
    if not user or not user.profile:
        raise HTTPException(status_code=404, detail=f"@{clean} not found on Pramaan.")

    privacy = user.privacy_settings
    if privacy and privacy.passport_visibility == "private":
        raise HTTPException(status_code=403, detail="This passport is private.")

    profile: Profile = user.profile
    connected = db.query(ConnectedAccount).filter(ConnectedAccount.user_id == user.id, ConnectedAccount.is_connected == True).all()
    evidence_q = db.query(EvidenceItem).filter(EvidenceItem.user_id == user.id, EvidenceItem.is_deleted == False)
    if privacy and privacy.hidden_evidence:
        evidence_q = evidence_q.filter(EvidenceItem.visibility == "public")
    evidence = evidence_q.all()

    return {
        "username": user.username,
        "full_name": user.full_name,
        "profile_photo": profile.profile_photo,
        "country": profile.country or "India",
        "bio": profile.bio,
        "college": profile.college,
        "degree": profile.degree,
        "branch": profile.branch,
        "grad_year": profile.grad_year,
        "career_goal": profile.career_goal or profile.target_role,
        "current_role": profile.current_role,
        "reputation_score": profile.reputation_score,
        "trust_score": profile.trust_score,
        "learning_velocity": profile.learning_velocity,
        "connected_platforms": [c.platform for c in connected],
        "verified_skills": db.query(VerifiedSkill).filter(VerifiedSkill.user_id == user.id).all(),
        "evidence_items": evidence,
        "projects": db.query(Project).filter(Project.user_id == user.id, Project.is_deleted == False).all(),
        "timeline": db.query(TimelineEvent).filter(TimelineEvent.user_id == user.id).order_by(TimelineEvent.id).all(),
        "snapshots": db.query(ReputationSnapshot).filter(ReputationSnapshot.user_id == user.id).all(),
        "achievements": db.query(Achievement).filter(Achievement.user_id == user.id, Achievement.is_deleted == False).all(),
        "contact_hidden": privacy.hidden_contact if privacy else False,
    }
