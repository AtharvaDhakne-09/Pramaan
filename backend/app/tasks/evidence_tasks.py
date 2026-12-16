import httpx
from datetime import datetime, timezone
from app.tasks.celery_app import celery_app
from app.core.database import SessionLocal
from app.agents.evidence_agent import EvidenceAgent
from app.services.reputation_service import recalculate_reputation
from app.services.profile_service import create_notification
from app.models import ConnectedAccount, EvidenceItem


def sync_connected_platform_logic(db, account_id: int):
    conn = db.query(ConnectedAccount).filter(ConnectedAccount.id == account_id).first()
    if not conn:
        return
    conn.sync_status = "syncing"
    db.commit()

    synced_repos = 0
    token = None
    repos = []

    if conn.platform == "github":
        if conn.oauth_token_encrypted:
            from app.core.security import decrypt_secret
            from app.services.oauth_service import get_github_repos
            try:
                token = decrypt_secret(conn.oauth_token_encrypted)
                repos = get_github_repos(token)
            except Exception:
                repos = []
        elif conn.handle:
            try:
                with httpx.Client(timeout=10) as client:
                    resp = client.get(
                        f"https://api.github.com/users/{conn.handle}/repos?sort=pushed&per_page=20",
                        headers={"Accept": "application/json"}
                    )
                    if resp.status_code == 200 and isinstance(resp.json(), list):
                        repos = [r for r in resp.json() if not r.get("fork")]
            except Exception:
                repos = []

        for repo in repos:
            repo_url = repo.get("html_url")
            if not repo_url:
                continue
            existing = db.query(EvidenceItem).filter(
                EvidenceItem.user_id == conn.user_id,
                EvidenceItem.source_platform == "github",
                EvidenceItem.url == repo_url,
            ).first()
            if existing:
                continue
            db.add(EvidenceItem(
                user_id=conn.user_id,
                title=repo.get("name") or repo.get("full_name", "GitHub Repository"),
                description=repo.get("description") or "Auto-synced from GitHub account.",
                category="repository",
                source_platform="github",
                url=repo_url,
                verification_status="verified",
                verification_method="oauth" if conn.oauth_token_encrypted else "public_api",
                verified_at=datetime.now(timezone.utc),
                upload_state="verified",
                evidence_metadata={
                    "repo_owner": (repo.get("owner") or {}).get("login"),
                    "stars": repo.get("stargazers_count", 0),
                    "language": repo.get("language"),
                    "fork": repo.get("fork", False),
                },
                created_by=conn.user_id,
            ))
            synced_repos += 1

        # Auto-import top repos as Project models with deep intelligence & VerifiedSkill records
        if repos:
            from app.services.github_analytics_service import import_top_repos_as_projects, fetch_github_analytics
            try:
                import_top_repos_as_projects(db=db, user_id=conn.user_id, token=token or "", repos=repos, max_repos=6)
            except Exception:
                pass

            if token:
                try:
                    metrics = fetch_github_analytics(token, repos, conn)
                    conn.metrics = metrics
                except Exception:
                    conn.metrics = {"public_repos": len(repos), "repos_synced": synced_repos}
            else:
                total_stars = sum(r.get("stargazers_count", 0) for r in repos)
                conn.metrics = {
                    "public_repos": len(repos),
                    "repos_synced": synced_repos,
                    "total_stars": total_stars,
                    "source": "public_api",
                    "synced_at": datetime.now(timezone.utc).isoformat(),
                }
        else:
            conn.metrics = {"public_repos": 0, "repos_synced": 0}

        conn.sync_status = "synced"
    else:
        conn.metrics = {}
        conn.sync_status = "connected"

    conn.last_synced_at = datetime.now(timezone.utc)
    db.commit()

    try:
        create_notification(
            db, conn.user_id, "platform_connected",
            f"{conn.platform.title()} Connected",
            f"@{conn.handle} connected. Synced {synced_repos} repositories and project intelligence.",
            "/dashboard/accounts",
        )
    except Exception:
        pass

    recalculate_reputation(db, conn.user_id)


@celery_app.task(name="process_evidence_upload")
def process_evidence_upload(evidence_id: int):
    db = SessionLocal()
    try:
        item = EvidenceAgent.analyze_upload(db, evidence_id)
        recalculate_reputation(db, item.user_id)
        create_notification(
            db, item.user_id, "evidence_analyzed",
            "Evidence analysis complete",
            f"'{item.title}' is ready for verification review.",
            f"/dashboard/evidence",
        )
    finally:
        db.close()


@celery_app.task(name="sync_connected_platform")
def sync_connected_platform(account_id: int):
    db = SessionLocal()
    try:
        sync_connected_platform_logic(db, account_id)
    finally:
        db.close()


@celery_app.task(name="recalculate_user_reputation")
def recalculate_user_reputation(user_id: int):
    db = SessionLocal()
    try:
        recalculate_reputation(db, user_id)
    finally:
        db.close()

