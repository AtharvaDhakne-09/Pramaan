from typing import List, Dict, Any
from app.models import User, EvidenceItem, VerifiedSkill

class TrustAndVerificationEngine:
    """
    Candidate Verification Engine.
    Detects discrepancies between profile claims and verified evidence.
    """
    
    @staticmethod
    def audit_candidate(
        user: User,
        evidence_list: List[EvidenceItem],
        skills_list: List[VerifiedSkill]
    ) -> Dict[str, Any]:
        
        discrepancies = []
        verified_skills_names = [s.skill_name.lower() for s in skills_list]
        
        # Check target career goal against actual evidence
        if user.career_goal:
            goal_lower = user.career_goal.lower()
            if "ai" in goal_lower or "machine learning" in goal_lower:
                ai_skills = [s for s in skills_list if s.domain.lower() in ["ai/ml", "ai", "machine learning"]]
                if not ai_skills:
                    discrepancies.append({
                        "type": "Unverified Career Goal",
                        "severity": "Medium",
                        "claim": f"Target Career Goal is '{user.career_goal}'",
                        "finding": "No direct AI/ML repositories or research papers detected in verified evidence.",
                        "recommendation": "Submit GitHub repos containing PyTorch/TensorFlow or AI project reports."
                    })
            elif "backend" in goal_lower:
                backend_skills = [s for s in skills_list if s.domain.lower() == "backend"]
                if not backend_skills:
                    discrepancies.append({
                        "type": "Unverified Career Goal",
                        "severity": "Medium",
                        "claim": f"Target Career Goal is '{user.career_goal}'",
                        "finding": "Missing backend frameworks (e.g. FastAPI, Node, Django) in verified evidence list.",
                        "recommendation": "Connect GitHub account with backend projects or upload ZIP archives."
                    })

        # Check for unbacked skill claims
        for skill in skills_list:
            if not skill.evidence_ids:
                discrepancies.append({
                    "type": "Orphaned Skill Claim",
                    "severity": "Low",
                    "claim": f"Claimed skill '{skill.skill_name}'",
                    "finding": "Skill is registered without linked evidence items.",
                    "recommendation": "Attach supporting repository or certificate evidence."
                })

        # Audit overall trust rating
        trust_status = "High Trust"
        if len(discrepancies) > 2:
            trust_status = "Needs Verification"
        elif len(discrepancies) > 0:
            trust_status = "Verified with Minor Caveats"

        return {
            "username": user.username,
            "trust_score": user.trust_score,
            "trust_status": trust_status,
            "total_verified_evidence": len([e for e in evidence_list if e.verification_status == "verified"]),
            "discrepancy_count": len(discrepancies),
            "discrepancies": discrepancies,
            "audit_timestamp": "2026-08-01T16:50:00Z"
        }
