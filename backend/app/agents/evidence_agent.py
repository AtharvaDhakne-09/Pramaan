from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.models import ConnectedAccount, EvidenceItem, User
from app.services.llm_service import complete


PLATFORM_URLS = {
    "github": "https://github.com/{handle}",
    "linkedin": "https://linkedin.com/in/{handle}",
    "leetcode": "https://leetcode.com/{handle}",
    "hackerrank": "https://hackerrank.com/{handle}",
    "kaggle": "https://kaggle.com/{handle}",
    "stackoverflow": "https://stackoverflow.com/users/{handle}",
    "devpost": "https://devpost.com/{handle}",
    "orcid": "https://orcid.org/{handle}",
    "scholar": "https://scholar.google.com/citations?user={handle}",
    "behance": "https://behance.net/{handle}",
    "portfolio": "{handle}",
}


class EvidenceAgent:
    @staticmethod
    def connect_platform(db: Session, user: User, platform: str, handle: str) -> ConnectedAccount:
        platform = platform.lower()
        url_template = PLATFORM_URLS.get(platform, "https://{platform}.com/{handle}")
        url = url_template.format(handle=handle, platform=platform)

        conn = db.query(ConnectedAccount).filter(
            ConnectedAccount.user_id == user.id,
            ConnectedAccount.platform == platform,
        ).first()

        if not conn:
            conn = ConnectedAccount(
                user_id=user.id,
                platform=platform,
                handle=handle,
                url=url,
                is_connected=True,
                sync_status="connected",
                created_by=user.id,
            )
            db.add(conn)
        else:
            conn.handle = handle
            conn.url = url
            conn.is_connected = True
            conn.sync_status = "connected"
            conn.last_synced_at = datetime.now(timezone.utc)

        db.commit()
        db.refresh(conn)

        from app.tasks.evidence_tasks import sync_connected_platform, sync_connected_platform_logic
        try:
            sync_connected_platform.delay(conn.id)
        except Exception:
            pass
        sync_connected_platform_logic(db, conn.id)
        return conn

    @staticmethod
    def analyze_upload(db: Session, evidence_id: int) -> EvidenceItem:
        item = db.query(EvidenceItem).filter(EvidenceItem.id == evidence_id).first()
        if not item:
            raise ValueError("Evidence not found")

        item.upload_state = "scanning"
        db.commit()

        # Structured metadata extraction (deterministic, not LLM-scored)
        meta = item.evidence_metadata or {}
        meta.update({
            "analyzed_at": datetime.now(timezone.utc).isoformat(),
            "file_type": item.mime_type,
            "size_bytes": item.file_size,
        })

        if item.category == "certificate":
            meta["detected_type"] = "certificate"
        elif item.mime_type == "application/pdf":
            meta["detected_type"] = "document"
        elif item.mime_type and item.mime_type.startswith("image/"):
            meta["detected_type"] = "image"

        item.evidence_metadata = meta
        # Metadata extraction cannot establish that a document is genuine.
        # Retain it for provider verification or human review.
        item.upload_state = "analyzed"
        item.verification_status = "pending_review"
        item.verification_method = "metadata_analysis"
        db.commit()
        db.refresh(item)
        return item

    @staticmethod
    def generate_analysis_notes(item: EvidenceItem) -> str | None:
        """Best-effort LLM description of an uploaded evidence item (never a verdict)."""
        title = item.title or item.file_name or "Untitled"
        desc = item.description or ""
        meta = item.evidence_metadata or {}
        detected = meta.get("detected_type", item.mime_type or "unknown")
        prompt = (
            f"Evidence item: {title}\n"
            f"Category: {item.category}\n"
            f"Detected type: {detected}\n"
            f"User description: {desc or 'none provided'}\n\n"
            "Write 1-2 neutral sentences describing what this evidence item appears to be. "
            "Do not judge authenticity or assign any verification verdict."
        )
        return complete(
            "You are a neutral evidence curator. Describe evidence factually without verdicts.",
            prompt,
            temperature=0.2,
        )
