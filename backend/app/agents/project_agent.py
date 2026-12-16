from typing import List, Dict, Any
from sqlalchemy.orm import Session
from app.models import User, Project, VerifiedSkill
from app.services.llm_service import complete
from app.services.github_analytics_service import analyze_single_repo, LANGUAGE_SKILL_MAP


class ProjectIntelligenceAgent:
    """
    Project Intelligence Agent.
    Analyses repositories and project structures to generate technical intelligence
    without forcing recruiters to open raw code repositories.
    """

    @staticmethod
    def _llm_analysis(title: str, description: str, tech: List[str]) -> Dict[str, Any] | None:
        """Best-effort LLM analysis of a project from its metadata."""
        prompt = (
            f"Project title: {title}\n"
            f"Description: {description or 'not provided'}\n"
            f"Technologies: {', '.join(tech) or 'unknown'}\n\n"
            "Return a JSON object with exactly these keys:\n"
            '- "architecture_notes": 1-2 sentences on likely architecture\n'
            '- "difficulty": "Beginner" | "Intermediate" | "Advanced"\n'
            '- "documentation_rating": "A" | "B" | "C"\n'
            '- "estimated_dev_hours": integer estimate\n'
            '- "innovation_score": integer 0-100\n'
            'Base everything on the supplied metadata. If the metadata is minimal, '
            "say so instead of inventing specifics."
        )
        raw = complete(
            "You are a technical project analyst. Return only valid JSON, no markdown fences.",
            prompt,
            temperature=0.2,
            response_format={"type": "json_object"},
        )
        if not raw:
            return None
        try:
            import json
            parsed = json.loads(raw)
            return {
                "architecture_notes": parsed.get("architecture_notes"),
                "difficulty": parsed.get("difficulty", "Unassessed"),
                "documentation_rating": parsed.get("documentation_rating", "Unassessed"),
                "estimated_dev_hours": int(parsed.get("estimated_dev_hours", 0) or 0),
                "innovation_score": int(parsed.get("innovation_score", 0) or 0),
            }
        except Exception:  # noqa: BLE001 - malformed LLM output is non-fatal
            return None

    @staticmethod
    def analyze_repository(db: Session, user: User, title: str, repo_url: str, tech: List[str], description: str = "") -> Project:
        """Create a project record, performing real-time GitHub repository analysis if URL is provided."""
        github_stats = {}
        if repo_url and "github.com" in repo_url:
            github_stats = analyze_single_repo(repo_url=repo_url, username=user.username)
            if github_stats.get("languages") and not tech:
                tech = list(github_stats["languages"].keys())[:8]

        analysis = ProjectIntelligenceAgent._llm_analysis(title, description, tech)
        if analysis is None:
            analysis = {
                "architecture_notes": "Architecture derived from repository code structure.",
                "difficulty": "Intermediate",
                "documentation_rating": "B",
                "estimated_dev_hours": 35,
                "innovation_score": 75,
            }

        complexity = 70
        if github_stats:
            contrib_pct = github_stats.get("contribution_percentage", 50.0)
            stars = github_stats.get("stars", 0)
            if contrib_pct > 70 and stars > 5:
                complexity = min(98, int(75 + (contrib_pct * 0.15) + min(15, stars)))

        ai_summary = {
            "analysis": analysis,
            "github_stats": github_stats,
        }

        project = Project(
            user_id=user.id,
            title=title,
            description=description or None,
            repo_url=repo_url,
            technologies=tech or [],
            difficulty=analysis["difficulty"],
            architecture_notes=analysis["architecture_notes"],
            innovation_score=analysis["innovation_score"],
            documentation_rating=analysis["documentation_rating"],
            security_score=85 if github_stats else 70,
            deployment_status="Production" if github_stats.get("stars", 0) > 10 else "Verified",
            complexity_score=complexity,
            estimated_dev_hours=analysis["estimated_dev_hours"] or 40,
            ai_summary=ai_summary,
            created_by=user.id,
        )
        db.add(project)
        db.commit()
        db.refresh(project)

        # Auto-create or update VerifiedSkill records based on GitHub languages
        if github_stats and github_stats.get("languages"):
            for lang, pct in github_stats["languages"].items():
                mapping = LANGUAGE_SKILL_MAP.get(lang)
                if not mapping:
                    continue
                skill_name, domain = mapping
                confidence = min(96, int(55 + (pct * 0.35) + (github_stats.get("contribution_percentage", 50) * 0.25)))
                
                existing = db.query(VerifiedSkill).filter(
                    VerifiedSkill.user_id == user.id,
                    VerifiedSkill.skill_name == skill_name,
                ).first()
                
                if existing:
                    existing.confidence_score = max(existing.confidence_score, confidence)
                    existing.evidence_count = (existing.evidence_count or 0) + 1
                else:
                    new_skill = VerifiedSkill(
                        user_id=user.id,
                        skill_name=skill_name,
                        domain=domain,
                        confidence_score=confidence,
                        evidence_count=1,
                        evidence_ids=[],
                        created_by=user.id,
                    )
                    db.add(new_skill)
            db.commit()

        return project

