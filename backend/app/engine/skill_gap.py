from typing import List, Dict, Any
from app.models import User, VerifiedSkill

CAREER_BENCHMARKS = {
    "Backend Engineer": {
        "required_skills": ["Python", "FastAPI", "PostgreSQL", "Docker", "REST API", "Redis"],
        "recommended_skills": ["Kafka", "GraphQL", "Kubernetes", "CI/CD", "System Design"],
        "domain": "Backend"
    },
    "AI Engineer": {
        "required_skills": ["Python", "PyTorch", "Transformers", "LLMs", "FastAPI", "Vector DBs"],
        "recommended_skills": ["LangChain", "Model Fine-tuning", "ONNX", "Docker", "MLOps"],
        "domain": "AI/ML"
    },
    "Data Scientist": {
        "required_skills": ["Python", "Pandas", "Scikit-Learn", "SQL", "Statistics", "Data Visualization"],
        "recommended_skills": ["Spark", "Feature Engineering", "A/B Testing", "Time Series"],
        "domain": "Data"
    },
    "Full Stack Engineer": {
        "required_skills": ["React", "Next.js", "TypeScript", "Node.js", "PostgreSQL", "Tailwind CSS"],
        "recommended_skills": ["GraphQL", "Docker", "State Management", "Testing"],
        "domain": "Fullstack"
    }
}

class SkillGapEngine:
    @staticmethod
    def analyze_gap(user: User, user_skills: List[VerifiedSkill]) -> Dict[str, Any]:
        target_role = user.career_goal or "Backend Engineer"
        benchmark = CAREER_BENCHMARKS.get(target_role, CAREER_BENCHMARKS["Backend Engineer"])

        existing_skill_names = set(s.skill_name.lower() for s in user_skills)
        
        acquired_required = []
        missing_required = []
        for req in benchmark["required_skills"]:
            if req.lower() in existing_skill_names:
                acquired_required.append(req)
            else:
                missing_required.append(req)

        missing_recommended = [rec for rec in benchmark["recommended_skills"] if rec.lower() not in existing_skill_names]

        readiness_score = int((len(acquired_required) / len(benchmark["required_skills"])) * 100) if benchmark["required_skills"] else 100

        learning_suggestions = []
        for m in missing_required[:3]:
            learning_suggestions.append({
                "skill": m,
                "priority": "High",
                "action": f"Build a project incorporating {m} and push to GitHub or upload a project zip."
            })
        for m in missing_recommended[:2]:
            learning_suggestions.append({
                "skill": m,
                "priority": "Medium",
                "action": f"Gain hands-on experience in {m} to boost role readiness."
            })

        return {
            "target_role": target_role,
            "readiness_score": readiness_score,
            "acquired_required_skills": acquired_required,
            "missing_required_skills": missing_required,
            "missing_recommended_skills": missing_recommended,
            "learning_suggestions": learning_suggestions
        }
