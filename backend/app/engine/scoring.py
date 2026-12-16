from typing import Any

from app.models import EvidenceItem, Project, TimelineEvent, User, VerifiedSkill


class DeterministicReputationEngine:
    """Evidence → Structured Analysis → Deterministic Scoring → Reputation Score."""

    @staticmethod
    def calculate_user_reputation(
        user: User,
        evidence_list: list[EvidenceItem],
        skills_list: list[VerifiedSkill],
        projects_list: list[Project],
        timeline_list: list[TimelineEvent],
    ) -> dict[str, Any]:
        tech_depth_pts = 0
        tech_evidence_ids: list[int] = []
        for project in projects_list:
            p_score = int(project.complexity_score * 1.5)
            if project.difficulty == "Expert":
                p_score += 30
            elif project.difficulty == "Advanced":
                p_score += 20
            tech_depth_pts += p_score
            tech_evidence_ids.extend(project.evidence_ids or [])
        tech_depth_pts = min(300, tech_depth_pts)

        quality_pts = 0
        quality_evidence_ids: list[int] = []
        for project in projects_list:
            doc_boost = {"A+": 40, "A": 30, "B": 15}.get(project.documentation_rating, 5)
            sec_boost = int(project.security_score * 0.4)
            innov_boost = int(project.innovation_score * 0.4)
            quality_pts += doc_boost + sec_boost + innov_boost
            quality_evidence_ids.extend(project.evidence_ids or [])
        quality_pts = min(200, quality_pts)

        skill_pts = 0
        skill_evidence_ids: list[int] = []
        for skill in skills_list:
            if skill.confidence_score >= 85:
                skill_pts += 25
            elif skill.confidence_score >= 70:
                skill_pts += 15
            else:
                skill_pts += 10
            skill_evidence_ids.extend(skill.evidence_ids or [])
        skill_pts = min(200, skill_pts)

        velocity_pts = 0
        velocity_evidence_ids: list[int] = []
        for event in timeline_list:
            velocity_pts += int(event.impact_score * 0.2)
            if event.evidence_id:
                velocity_evidence_ids.append(event.evidence_id)
        velocity_pts = min(150, velocity_pts)

        external_pts = 0
        external_evidence_ids: list[int] = []
        for ev in evidence_list:
            if ev.verification_status == "verified":
                if ev.category in ["certificate", "paper"]:
                    external_pts += 30
                elif ev.category in ["pull_request", "hackathon"]:
                    external_pts += 20
                elif ev.category in ["competitive", "repository", "project"]:
                    external_pts += 15
                external_evidence_ids.append(ev.id)
        external_pts = min(150, external_pts)

        total = max(100, min(1000, tech_depth_pts + quality_pts + skill_pts + velocity_pts + external_pts))
        verified = len([e for e in evidence_list if e.verification_status == "verified"])
        trust = round(min(100.0, max(0.0, (verified / len(evidence_list) * 100) if evidence_list else 100.0)), 1)

        return {
            "reputation_score": total,
            "trust_score": trust,
            "breakdown": {
                "technical_depth": {"points": tech_depth_pts, "max_points": 300, "evidence_ids": list(set(tech_evidence_ids))},
                "code_quality_security": {"points": quality_pts, "max_points": 200, "evidence_ids": list(set(quality_evidence_ids))},
                "skill_matrix_confidence": {"points": skill_pts, "max_points": 200, "evidence_ids": list(set(skill_evidence_ids))},
                "consistency_learning_velocity": {"points": velocity_pts, "max_points": 150, "evidence_ids": list(set(velocity_evidence_ids))},
                "external_proofs": {"points": external_pts, "max_points": 150, "evidence_ids": list(set(external_evidence_ids))},
            },
        }
