"""Seed demo data for Pramaan."""
from datetime import datetime, timezone

from app.core.database import SessionLocal, engine, Base
from app.core.security import get_password_hash
from app.models import (
    Achievement, ConnectedAccount, EvidenceItem, Profile, PrivacySettings,
    Project, ReputationSnapshot, TimelineEvent, User, VerifiedSkill,
)
from app.services.reputation_service import recalculate_reputation


def seed_database():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if db.query(User).filter(User.username == "atharva").first():
            return

        # Demo creator
        creator = User(
            username="atharva",
            email="atharva@pramaan.ai",
            hashed_password=get_password_hash("password123"),
            full_name="Atharva Dhakne",
            role="creator",
            is_email_verified=True,
            email_verified_at=datetime.now(timezone.utc),
        )
        db.add(creator)
        db.flush()

        db.add(Profile(
            user_id=creator.id,
            bio="Building AI microservices & evidence-based reputation systems.",
            country="India",
            location="Pune, India",
            college="Pune Institute of Computer Technology (PICT)",
            degree="Bachelor of Technology",
            branch="Computer Engineering",
            grad_year=2025,
            current_role="Student",
            target_role="AI Engineer",
            career_goal="AI Engineer",
            profile_status="complete",
        ))
        db.add(PrivacySettings(user_id=creator.id))

        # Demo recruiter
        recruiter = User(
            username="recruiter_demo",
            email="recruiter@pramaan.ai",
            hashed_password=get_password_hash("password123"),
            full_name="Demo Recruiter",
            role="recruiter",
            is_email_verified=True,
            email_verified_at=datetime.now(timezone.utc),
        )
        db.add(recruiter)
        db.flush()
        db.add(Profile(user_id=recruiter.id, profile_status="complete"))
        db.add(PrivacySettings(user_id=recruiter.id))

        # Demo admin
        admin = User(
            username="admin",
            email="admin@pramaan.ai",
            hashed_password=get_password_hash("password123"),
            full_name="Pramaan Admin",
            role="administrator",
            is_email_verified=True,
            email_verified_at=datetime.now(timezone.utc),
        )
        db.add(admin)
        db.flush()
        db.add(Profile(user_id=admin.id, profile_status="complete"))
        db.add(PrivacySettings(user_id=admin.id))

        db.commit()
        db.refresh(creator)

        # Connected accounts
        for platform, handle in [("github", "atharva-dev"), ("leetcode", "atharva"), ("scholar", "abc123")]:
            db.add(ConnectedAccount(
                user_id=creator.id, platform=platform, handle=handle,
                url=f"https://{platform}.com/{handle}", is_connected=True,
                sync_status="synced", created_by=creator.id,
                metrics={"status": "synced"},
            ))

        # Evidence
        evidence_data = [
            ("Pramaan Engine - Vector Search", "repository", "GitHub", "verified"),
            ("Efficient Sparse Attention in Transformers", "paper", "Google Scholar", "verified"),
            ("National AI Hackathon First Prize", "hackathon", "Devpost", "verified"),
            ("AWS Solutions Architect Certificate", "certificate", "Upload", "verified"),
        ]
        ev_ids = []
        for title, cat, platform, status in evidence_data:
            ev = EvidenceItem(
                user_id=creator.id, title=title, category=cat,
                source_platform=platform, verification_status=status,
                upload_state="verified", verified_at=datetime.now(timezone.utc),
                created_by=creator.id,
            )
            db.add(ev)
            db.flush()
            ev_ids.append(ev.id)

        # Skills
        skills = [
            ("Python", "Backend & AI", 96, [ev_ids[0]]),
            ("FastAPI", "Backend", 94, [ev_ids[0]]),
            ("PyTorch", "AI/ML", 92, [ev_ids[1]]),
            ("PostgreSQL", "Database", 88, [ev_ids[0]]),
            ("Docker", "DevOps", 85, [ev_ids[0]]),
        ]
        for name, domain, score, eids in skills:
            db.add(VerifiedSkill(
                user_id=creator.id, skill_name=name, domain=domain,
                confidence_score=score, evidence_count=len(eids),
                evidence_ids=eids, strengths=[f"Demonstrated {name} in production projects"],
                created_by=creator.id,
            ))

        # Projects
        db.add(Project(
            user_id=creator.id, title="Pramaan Reputation Engine",
            description="Distributed reputation engine with vector search.",
            repo_url="https://github.com/atharva-dev/pramaan-core",
            technologies=["FastAPI", "PostgreSQL", "Redis", "Docker"],
            difficulty="Expert", complexity_score=92, innovation_score=90,
            security_score=88, documentation_rating="A",
            evidence_ids=[ev_ids[0]], created_by=creator.id,
        ))

        # Timeline
        events = [
            ("First Open Source Contribution", "Jan 2023", "OpenSource", 75),
            ("Pramaan Engine Launch", "Jan 2026", "Project", 95),
            ("IEEE Paper Published", "Nov 2025", "Research", 90),
            ("National Hackathon Win", "Nov 2025", "Hackathon", 88),
        ]
        for title, date, cat, impact in events:
            db.add(TimelineEvent(
                user_id=creator.id, title=title, date_str=date,
                category=cat, impact_score=impact, created_by=creator.id,
            ))

        # Achievement
        db.add(Achievement(
            user_id=creator.id, title="First Prize - National AI Hackathon",
            event_name="MeitY Generative AI Hackathon 2025",
            organizer="Ministry of Electronics & IT",
            location="New Delhi", evidence_id=ev_ids[2], created_by=creator.id,
        ))

        db.commit()
        recalculate_reputation(db, creator.id)
        print("[OK] Database seeded (atharva/recruiter_demo/admin -- password: password123)")

    finally:
        db.close()


if __name__ == "__main__":
    seed_database()
