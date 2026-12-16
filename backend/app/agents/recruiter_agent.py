from typing import List, Dict, Any
from sqlalchemy.orm import Session
from app.models import User, VerifiedSkill, EvidenceItem, Project
from app.services.llm_service import complete

class RecruiterInsightsAgent:
    """
    Recruiter Insights Agent.
    Provides candidate summaries, side-by-side candidate evaluations, and Job Description matching.
    """

    @staticmethod
    def _llm_summary(user: User, matched_skills: List[Dict[str, Any]], missing_skills: List[str], job_title: str, job_description: str) -> str | None:
        """Generate a natural-language candidate summary via the local LLM (best-effort)."""
        skills_text = ", ".join(f"{m['skill']} ({m['confidence']}% confidence)" for m in matched_skills) or "none"
        missing_text = ", ".join(missing_skills) or "none"
        prompt = (
            f"Candidate: {user.full_name} (@{user.username}).\n"
            f"Job title: {job_title}\n"
            f"Job description: {job_description[:2000] or 'not provided'}\n"
            f"Matched skills: {skills_text}\n"
            f"Missing skills: {missing_text}\n"
            f"Reputation score: {user.reputation_score}, Trust score: {user.trust_score}\n\n"
            "Write a concise 2-3 sentence candidate-fit summary for a recruiter. "
            "Do not invent facts or skills. Stick to the supplied data."
        )
        return complete(
            "You are a professional technical recruiter. Summarize candidate fit factually and concisely.",
            prompt,
            temperature=0.3,
        )

    @staticmethod
    def evaluate_role_match(
        user: User,
        skills: List[VerifiedSkill],
        projects: List[ProjectIntelligence],
        job_title: str,
        required_skills: List[str],
        job_description: str
    ) -> Dict[str, Any]:
        
        candidate_skill_names = [s.skill_name.lower() for s in skills]
        
        matched_skills = []
        missing_skills = []

        for req in required_skills:
            if any(req.lower() in cs for cs in candidate_skill_names):
                # find skill confidence
                matching_skill = next((s for s in skills if req.lower() in s.skill_name.lower()), None)
                conf = matching_skill.confidence_score if matching_skill else 80
                matched_skills.append({
                    "skill": req,
                    "confidence": conf,
                    "evidence_count": matching_skill.evidence_count if matching_skill else 1
                })
            else:
                missing_skills.append(req)

        match_score = int((len(matched_skills) / len(required_skills)) * 100) if required_skills else 100

        # Adjust score based on candidate overall reputation & trust score
        reputation_bonus = int((user.reputation_score - 500) / 25)
        final_match_score = max(10, min(99, match_score + reputation_bonus))

        # Deterministic fallback summary (always available, never LLM-scored).
        summary = f"{user.full_name} is a {final_match_score}% fit for the {job_title} role. "
        if final_match_score >= 80:
            summary += f"Strong match with verified proof in {', '.join([m['skill'] for m in matched_skills[:3]])}."
        else:
            summary += f"Candidate possesses core competencies but lacks explicit evidence for {', '.join(missing_skills[:2])}."

        llm_summary = RecruiterInsightsAgent._llm_summary(user, matched_skills, missing_skills, job_title, job_description)
        if llm_summary:
            summary = llm_summary

        return {
            "candidate_username": user.username,
            "candidate_name": user.full_name,
            "job_title": job_title,
            "role_match_score": final_match_score,
            "summary": summary,
            "matched_skills": matched_skills,
            "missing_skills": missing_skills,
            "trust_score": user.trust_score,
            "reputation_score": user.reputation_score,
            "summary_source": "llm" if llm_summary else "deterministic"
        }

    @staticmethod
    def compare_candidates(candidates_data: List[Dict[str, Any]]) -> Dict[str, Any]:
        return {
            "compared_count": len(candidates_data),
            "matrix": candidates_data
        }
