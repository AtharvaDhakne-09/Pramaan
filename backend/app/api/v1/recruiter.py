from datetime import datetime, timezone

from fastapi import APIRouter, Depends, Query
from fastapi.encoders import jsonable_encoder
from pydantic import BaseModel
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.api.v1.passport import get_public_passport
from app.core.database import get_db
from app.core.deps import RequireRecruiter
from app.core.exceptions import not_found
from app.models import PrivacySettings, Profile, RecruiterReport, SavedCandidate, User, VerifiedSkill
from app.schemas.schemas import APIResponse, CompareRequest, SaveCandidateRequest


class GenerateReportRequest(BaseModel):
    title: str
    usernames: list[str]


router = APIRouter(prefix="/recruiter", tags=["Recruiter"])


@router.get("/search")
def search_candidates(
    q: str | None = None,
    skill: str | None = None,
    college: str | None = None,
    role: str | None = None,
    location: str | None = None,
    grad_year: int | None = None,
    min_reputation: int | None = None,
    max_reputation: int | None = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    _recruiter: User = RequireRecruiter,
):
    query = (
        db.query(User)
        .join(Profile)
        .outerjoin(PrivacySettings, PrivacySettings.user_id == User.id)
        .filter(
            User.role == "creator",
            User.is_deleted == False,
            User.is_email_verified == True,
            or_(PrivacySettings.id.is_(None), PrivacySettings.passport_visibility == "public"),
        )
        .options(joinedload(User.profile), joinedload(User.verified_skills))
    )

    if q:
        query = query.filter(or_(
            User.username.ilike(f"%{q}%"),
            User.full_name.ilike(f"%{q}%"),
            Profile.college.ilike(f"%{q}%"),
            Profile.career_goal.ilike(f"%{q}%"),
        ))
    if college:
        query = query.filter(Profile.college.ilike(f"%{college}%"))
    if role:
        query = query.filter(or_(Profile.career_goal.ilike(f"%{role}%"), Profile.target_role.ilike(f"%{role}%")))
    if location:
        query = query.filter(or_(Profile.location.ilike(f"%{location}%"), Profile.country.ilike(f"%{location}%")))
    if grad_year:
        query = query.filter(Profile.grad_year == grad_year)
    if max_reputation is not None:
        query = query.filter(Profile.reputation_score <= max_reputation)
    if min_reputation is not None:
        query = query.filter(Profile.reputation_score >= min_reputation)
    if skill:
        query = query.filter(User.verified_skills.any(VerifiedSkill.skill_name.ilike(f"%{skill}%")))

    total = query.count()
    users = query.offset((page - 1) * page_size).limit(page_size).all()

    results = []
    for u in users:
        skills = u.verified_skills or []
        results.append({
            "id": u.id,
            "username": u.username,
            "full_name": u.full_name,
            "profile_photo": u.profile.profile_photo if u.profile else None,
            "college": u.profile.college if u.profile else None,
            "career_goal": u.profile.career_goal if u.profile else None,
            "reputation_score": u.profile.reputation_score if u.profile else 500,
            "trust_score": u.profile.trust_score if u.profile else 95.0,
            "verified_skills_count": len(skills),
            "top_skills": [s.skill_name for s in skills[:3]],
        })

    return APIResponse(data={
        "items": results,
        "total": total,
        "page": page,
        "page_size": page_size,
        "pages": (total + page_size - 1) // page_size,
    })


@router.post("/compare")
def compare_candidates(body: CompareRequest, db: Session = Depends(get_db), _recruiter: User = RequireRecruiter):
    passports = []
    for username in body.usernames:
        try:
            passports.append(get_public_passport(username, db))
        except Exception:
            continue
    return APIResponse(data=passports)


@router.get("/saved")
def list_saved(db: Session = Depends(get_db), recruiter: User = RequireRecruiter):
    saved = db.query(SavedCandidate).filter(SavedCandidate.recruiter_id == recruiter.id).all()
    results = []
    for s in saved:
        candidate = db.query(User).filter(User.id == s.candidate_id).options(joinedload(User.profile)).first()
        if (
            candidate
            and candidate.profile
            and candidate.role == "creator"
            and not candidate.is_deleted
            and (not candidate.privacy_settings or candidate.privacy_settings.passport_visibility == "public")
        ):
            results.append({
                "username": candidate.username,
                "full_name": candidate.full_name,
                "notes": s.notes,
                "reputation_score": candidate.profile.reputation_score,
                "saved_at": s.created_at.isoformat(),
            })
    return APIResponse(data=results)


@router.post("/saved")
def save_candidate(body: SaveCandidateRequest, db: Session = Depends(get_db), recruiter: User = RequireRecruiter):
    candidate = db.query(User).filter(
        User.username == body.candidate_username.strip().removeprefix("@").lower(),
        User.role == "creator",
        User.is_deleted == False,
        User.is_email_verified == True,
    ).first()
    if not candidate or (candidate.privacy_settings and candidate.privacy_settings.passport_visibility != "public"):
        raise not_found("Candidate", body.candidate_username)

    existing = db.query(SavedCandidate).filter(
        SavedCandidate.recruiter_id == recruiter.id,
        SavedCandidate.candidate_id == candidate.id,
    ).first()
    if existing:
        existing.notes = body.notes
    else:
        db.add(SavedCandidate(recruiter_id=recruiter.id, candidate_id=candidate.id, notes=body.notes))
    db.commit()
    return APIResponse(message="Candidate saved")


@router.delete("/saved/{username}")
def unsave_candidate(username: str, db: Session = Depends(get_db), recruiter: User = RequireRecruiter):
    candidate = db.query(User).filter(User.username == username.replace("@", "")).first()
    if candidate:
        db.query(SavedCandidate).filter(
            SavedCandidate.recruiter_id == recruiter.id,
            SavedCandidate.candidate_id == candidate.id,
        ).delete()
        db.commit()
    return APIResponse(message="Candidate removed from saved list")


@router.get("/reports")
def list_reports(db: Session = Depends(get_db), recruiter: User = RequireRecruiter):
    reports = db.query(RecruiterReport).filter(RecruiterReport.recruiter_id == recruiter.id).order_by(RecruiterReport.created_at.desc()).all()
    return APIResponse(data=[{
        "id": r.id, "title": r.title,
        "candidate_count": len(r.report_data.get("candidates", [])) if r.report_data else 0,
        "created_at": r.created_at.isoformat() if r.created_at else None,
        "report_data": r.report_data,
    } for r in reports])


@router.post("/reports")
def generate_report(body: GenerateReportRequest, db: Session = Depends(get_db), recruiter: User = RequireRecruiter):
    candidates = []
    for username in body.usernames[:5]:
        try:
            candidates.append(get_public_passport(username, db))
        except Exception:
            continue
    first = db.query(User).filter(User.username == body.usernames[0].replace("@", "")).first() if body.usernames else None
    report = RecruiterReport(
        recruiter_id=recruiter.id,
        candidate_id=first.id if first else recruiter.id,
        title=body.title,
        report_data={"candidates": jsonable_encoder(candidates), "generated_at": datetime.now(timezone.utc).isoformat()},
        created_by=recruiter.id,
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    return APIResponse(message="Report generated", data={"id": report.id, "title": report.title})
