from typing import List
from sqlalchemy.orm import Session
from app.models import User, VerifiedSkill, EvidenceItem
from app.services.llm_service import complete

class SkillVerificationAgent:
    """
    Skill Verification Agent.
    Maps evidence signals to verified skills with confidence scores and evidence links.
    """

    @staticmethod
    def explain_skill(skill: VerifiedSkill, evidence: List[EvidenceItem]) -> str | None:
        """Best-effort LLM explanation of why a skill is evidenced."""
        if not evidence:
            return None
        evidence_text = "; ".join(
            f"{e.title} ({e.category}, status: {e.verification_status})" for e in evidence[:5]
        )
        return complete(
            "You are an AI that explains professional skill verification. Be factual, concise, and never invent claims.",
            (
                f"Skill: {skill.skill_name}\n"
                f"Domain: {skill.domain}\n"
                f"Confidence: {skill.confidence_score}/100\n"
                f"Evidence: {evidence_text}\n\n"
                "Write 1-2 sentences explaining what the evidence demonstrates about this skill."
            ),
            temperature=0.2,
        )

    @staticmethod
    def sync_user_skills(db: Session, user: User) -> List[VerifiedSkill]:
        evidence_items = db.query(EvidenceItem).filter(EvidenceItem.user_id == user.id).all()
        evidence_ids = [e.id for e in evidence_items]

        # Never create default skills with invented confidence scores.
        existing_skills = db.query(VerifiedSkill).filter(VerifiedSkill.user_id == user.id).all()
        return existing_skills
