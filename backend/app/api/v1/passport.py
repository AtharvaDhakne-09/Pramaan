from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.core.exceptions import not_found
from app.models import (
    Achievement, ConnectedAccount, EvidenceItem, Profile, Project,
    ReputationSnapshot, TimelineEvent, User, VerifiedSkill,
)
from app.services.s3_service import get_s3_service

router = APIRouter(prefix="/passport", tags=["Public Passport"])


def _public_evidence(item: EvidenceItem, username: str) -> dict:
    """Return an explicit public allowlist; storage keys and direct upload URLs stay private."""
    is_external_repository = item.source_platform == "github" and bool(item.url)
    public_url = item.url if is_external_repository else None
    if item.source_platform == "upload" and item.file_key:
        public_url = f"{settings.BACKEND_URL}{settings.API_V1_STR}/passport/{username}/evidence/{item.id}/file"
    metadata = item.evidence_metadata or {}
    return {
        "id": item.id,
        "source_platform": item.source_platform,
        "category": item.category,
        "title": item.title,
        "description": item.description,
        "url": public_url,
        "verification_status": item.verification_status,
        "verified_at": item.verified_at,
        "evidence_metadata": {
            key: metadata[key] for key in ("repo_owner", "stars", "language") if key in metadata
        } if is_external_repository else {},
    }


def _public_skill(skill: VerifiedSkill) -> dict:
    return {
        "id": skill.id,
        "skill_name": skill.skill_name,
        "domain": skill.domain,
        "confidence_score": skill.confidence_score,
        "evidence_count": skill.evidence_count,
        "evidence_ids": skill.evidence_ids or [],
        "strengths": skill.strengths or [],
        "weak_areas": skill.weak_areas or [],
    }


def _public_project(project: Project) -> dict:
    return {
        "id": project.id,
        "title": project.title,
        "description": project.description,
        "repo_url": project.repo_url,
        "deployment_url": project.deployment_url,
        "technologies": project.technologies or [],
        "difficulty": project.difficulty,
        "innovation_score": project.innovation_score,
        "documentation_rating": project.documentation_rating,
        "security_score": project.security_score,
        "deployment_status": project.deployment_status,
        "complexity_score": project.complexity_score,
        "estimated_dev_hours": project.estimated_dev_hours,
        "ai_summary": project.ai_summary or {},
    }


@router.get("/{username}")
def get_public_passport(username: str, db: Session = Depends(get_db)):
    clean = username.strip().lower().removeprefix("@").strip()
    user = db.query(User).filter(User.username == clean, User.is_deleted == False).first()
    if not user or not user.profile:
        raise HTTPException(status_code=404, detail=f"@{clean} not found on Pramaan.")

    privacy = user.privacy_settings
    if privacy and privacy.passport_visibility != "public":
        raise HTTPException(status_code=403, detail="This passport is private.")

    profile: Profile = user.profile
    connected = db.query(ConnectedAccount).filter(
        ConnectedAccount.user_id == user.id, ConnectedAccount.is_connected == True
    ).all()
    evidence = []
    if not (privacy and privacy.hidden_evidence):
        public_evidence = db.query(EvidenceItem).filter(
            EvidenceItem.user_id == user.id,
            EvidenceItem.is_deleted == False,
            EvidenceItem.visibility == "public",
        ).order_by(EvidenceItem.created_at.desc()).all()
        evidence = [_public_evidence(item, user.username) for item in public_evidence]

    skills = db.query(VerifiedSkill).filter(VerifiedSkill.user_id == user.id).all()
    projects = db.query(Project).filter(
        Project.user_id == user.id, Project.is_deleted == False
    ).all()
    timeline = db.query(TimelineEvent).filter(TimelineEvent.user_id == user.id).order_by(TimelineEvent.id).all()
    snapshots = db.query(ReputationSnapshot).filter(ReputationSnapshot.user_id == user.id).all()
    achievements = db.query(Achievement).filter(
        Achievement.user_id == user.id, Achievement.is_deleted == False
    ).all()
    contact_hidden = privacy.hidden_contact if privacy else True

    result = {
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
        "connected_platforms": [account.platform for account in connected],
        "verified_skills": [_public_skill(skill) for skill in skills],
        "evidence_items": evidence,
        "projects": [_public_project(project) for project in projects],
        "timeline": [{
            "id": event.id,
            "title": event.title,
            "date_str": event.date_str,
            "category": event.category,
            "description": event.description,
            "impact_score": event.impact_score,
            "evidence_id": event.evidence_id,
        } for event in timeline],
        "snapshots": [{
            "id": snapshot.id,
            "month_year": snapshot.month_year,
            "reputation_score": snapshot.reputation_score,
            "trust_score": snapshot.trust_score,
            "total_evidence_count": snapshot.total_evidence_count,
        } for snapshot in snapshots],
        "achievements": [{
            "id": achievement.id,
            "title": achievement.title,
            "description": achievement.description,
            "event_name": achievement.event_name,
            "organizer": achievement.organizer,
            "location": achievement.location,
            "event_date": achievement.event_date,
            "evidence_id": achievement.evidence_id,
        } for achievement in achievements],
        "contact_hidden": contact_hidden,
    }
    if not contact_hidden:
        result["contact_email"] = profile.contact_email
        result["social_links"] = profile.social_links or {}
        result["portfolio_url"] = profile.portfolio_url
    return result


@router.get("/{username}/evidence/{evidence_id}/file")
def get_public_evidence_file(username: str, evidence_id: int, db: Session = Depends(get_db)):
    clean = username.strip().lower().removeprefix("@").strip()
    user = db.query(User).filter(User.username == clean, User.is_deleted == False).first()
    if not user or not user.profile:
        raise not_found("Public evidence")

    privacy = user.privacy_settings
    if not privacy or privacy.passport_visibility != "public" or privacy.hidden_evidence:
        raise not_found("Public evidence")

    item = db.query(EvidenceItem).filter(
        EvidenceItem.id == evidence_id,
        EvidenceItem.user_id == user.id,
        EvidenceItem.is_deleted == False,
        EvidenceItem.visibility == "public",
    ).first()
    if not item or not item.file_key:
        raise not_found("Public evidence")

    signed_url = get_s3_service().generate_presigned_url(item.file_key, expires_in=300)
    return RedirectResponse(url=signed_url, status_code=307)
