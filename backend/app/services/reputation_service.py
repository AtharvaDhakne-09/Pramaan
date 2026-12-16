from datetime import datetime, timezone
from typing import Any

from sqlalchemy.orm import Session

from app.engine.scoring import DeterministicReputationEngine
from app.models import EvidenceItem, Profile, Project, ReputationSnapshot, TimelineEvent, User, VerifiedSkill
from app.services.profile_service import create_notification


def recalculate_reputation(db: Session, user_id: int) -> dict[str, Any]:
    user = db.query(User).filter(User.id == user_id).first()
    if not user or not user.profile:
        return {}

    evidence = db.query(EvidenceItem).filter(EvidenceItem.user_id == user_id, EvidenceItem.is_deleted == False).all()
    skills = db.query(VerifiedSkill).filter(VerifiedSkill.user_id == user_id).all()
    projects = db.query(Project).filter(Project.user_id == user_id, Project.is_deleted == False).all()
    timeline = db.query(TimelineEvent).filter(TimelineEvent.user_id == user_id).all()

    result = DeterministicReputationEngine.calculate_user_reputation(user, evidence, skills, projects, timeline)

    profile: Profile = user.profile
    old_score = profile.reputation_score
    profile.reputation_score = result["reputation_score"]
    profile.trust_score = result["trust_score"]

    month_year = datetime.now(timezone.utc).strftime("%b %Y")
    snapshot = ReputationSnapshot(
        user_id=user_id,
        month_year=month_year,
        reputation_score=result["reputation_score"],
        trust_score=result["trust_score"],
        total_evidence_count=len(evidence),
        score_breakdown=result["breakdown"],
        explanation="Deterministic reputation recalculation based on verified evidence.",
    )
    db.add(snapshot)
    db.commit()

    if result["reputation_score"] > old_score:
        create_notification(
            db, user_id, "reputation_updated",
            "Reputation Increased",
            f"Your reputation score increased from {old_score} to {result['reputation_score']}.",
            f"/u/{user.username}",
        )

    return result
