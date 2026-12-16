from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_email_verified
from app.models import ConnectedAccount, Project, User
from app.schemas.schemas import APIResponse, ConnectAccountRequest, ProjectCreateRequest, ProjectResponse
from app.agents.evidence_agent import EvidenceAgent

router = APIRouter(tags=["Creator Resources"])

accounts_router = APIRouter(prefix="/accounts")
projects_router = APIRouter(prefix="/projects")


PLATFORMS = [
    "github", "linkedin", "leetcode", "hackerrank", "kaggle",
    "stackoverflow", "devpost", "orcid", "scholar", "behance", "portfolio",
]


@accounts_router.get("/platforms")
def list_platforms():
    return APIResponse(data=PLATFORMS)


@accounts_router.get("/me")
def list_connected(user: User = Depends(require_email_verified), db: Session = Depends(get_db)):
    accounts = db.query(ConnectedAccount).filter(ConnectedAccount.user_id == user.id).all()
    data = [{
        "platform": a.platform,
        "handle": a.handle,
        "url": a.url,
        "is_connected": a.is_connected,
        "sync_status": a.sync_status,
        "last_synced_at": a.last_synced_at.isoformat() if a.last_synced_at else None,
        "metrics": a.metrics,
    } for a in accounts]

    connected_platforms = {a["platform"] for a in data}
    for p in PLATFORMS:
        if p not in connected_platforms:
            data.append({"platform": p, "handle": "", "url": None, "is_connected": False, "sync_status": "disconnected", "last_synced_at": None, "metrics": {}})

    return APIResponse(data=data)


@accounts_router.post("/connect")
def connect_account(body: ConnectAccountRequest, user: User = Depends(require_email_verified), db: Session = Depends(get_db)):
    conn = EvidenceAgent.connect_platform(db, user, body.platform, body.handle)
    return APIResponse(message=f"Connected {body.platform}", data={"platform": conn.platform, "handle": conn.handle, "sync_status": conn.sync_status})


@accounts_router.delete("/{platform}")
def disconnect_account(platform: str, user: User = Depends(require_email_verified), db: Session = Depends(get_db)):
    conn = db.query(ConnectedAccount).filter(ConnectedAccount.user_id == user.id, ConnectedAccount.platform == platform.lower()).first()
    if conn:
        conn.is_connected = False
        conn.sync_status = "disconnected"
        db.commit()
    return APIResponse(message="Platform disconnected")


@projects_router.get("/me")
def list_projects(user: User = Depends(require_email_verified), db: Session = Depends(get_db)):
    projects = db.query(Project).filter(Project.user_id == user.id, Project.is_deleted == False).all()
    return APIResponse(data=[ProjectResponse.model_validate(p) for p in projects])


@projects_router.post("/")
def create_project(body: ProjectCreateRequest, user: User = Depends(require_email_verified), db: Session = Depends(get_db)):
    from app.agents.project_agent import ProjectIntelligenceAgent
    project = ProjectIntelligenceAgent.analyze_repository(
        db=db,
        user=user,
        title=body.title,
        repo_url=body.repo_url or "",
        tech=body.technologies,
        description=body.description or "",
    )

    from app.tasks.evidence_tasks import recalculate_user_reputation
    try:
        recalculate_user_reputation.delay(user.id)
    except Exception:
        pass

    return APIResponse(message="Project created and repository analyzed", data=ProjectResponse.model_validate(project))


@projects_router.delete("/{project_id}")
def delete_project(project_id: int, user: User = Depends(require_email_verified), db: Session = Depends(get_db)):
    from datetime import datetime, timezone
    project = db.query(Project).filter(Project.id == project_id, Project.user_id == user.id).first()
    if project:
        project.is_deleted = True
        project.deleted_at = datetime.now(timezone.utc)
        db.commit()
    return APIResponse(message="Project deleted")
