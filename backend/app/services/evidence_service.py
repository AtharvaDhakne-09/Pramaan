import io
import os
import zipfile
from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.exceptions import bad_request, not_found
from app.models import EvidenceItem, User
from app.services.activity_service import log_activity
from app.services.profile_service import create_notification
from app.services.s3_service import get_s3_service


ALLOWED_MIME = {
    "image/jpeg", "image/png", "image/gif",
    "text/plain", "application/pdf", "application/zip",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    "video/mp4",
}


def _detect_content_type(file_bytes: bytes, filename: str) -> str:
    """Perform lightweight signature validation; never trust browser MIME alone."""
    ext = os.path.splitext(filename)[1].lower()
    if file_bytes.startswith(b"%PDF-"):
        return "application/pdf"
    if file_bytes.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if file_bytes.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if file_bytes.startswith((b"GIF87a", b"GIF89a")):
        return "image/gif"
    if len(file_bytes) >= 12 and file_bytes[4:8] == b"ftyp":
        return "video/mp4"
    if ext == ".txt":
        try:
            decoded = file_bytes.decode("utf-8")
            if "\x00" not in decoded:
                return "text/plain"
        except UnicodeDecodeError:
            pass
        return "application/octet-stream"
    if zipfile.is_zipfile(io.BytesIO(file_bytes)):
        with zipfile.ZipFile(io.BytesIO(file_bytes)) as archive:
            members = set(archive.namelist())
        if ext == ".docx" and {"[Content_Types].xml", "word/document.xml"}.issubset(members):
            return "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        if ext == ".pptx" and {"[Content_Types].xml", "ppt/presentation.xml"}.issubset(members):
            return "application/vnd.openxmlformats-officedocument.presentationml.presentation"
        if ext == ".zip":
            return "application/zip"
    return "application/octet-stream"


def _validate_extension(filename: str) -> None:
    ext = os.path.splitext(filename)[1].lower()
    if ext not in settings.ALLOWED_UPLOAD_EXTENSIONS:
        raise bad_request(f"File type '{ext}' is not allowed.", {"allowed": settings.ALLOWED_UPLOAD_EXTENSIONS})


def upload_evidence(
    db: Session,
    user: User,
    file_bytes: bytes,
    filename: str,
    content_type: str,
    title: str,
    description: str | None,
    category: str,
) -> EvidenceItem:
    if len(file_bytes) > settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024:
        raise bad_request(f"File exceeds maximum size of {settings.MAX_UPLOAD_SIZE_MB}MB.")

    _validate_extension(filename)
    detected_type = _detect_content_type(file_bytes, filename)
    if detected_type not in ALLOWED_MIME:
        raise bad_request("File contents do not match a supported evidence format.")
    if content_type and content_type != "application/octet-stream" and content_type != detected_type:
        raise bad_request("The supplied file type does not match the file contents.")

    item = EvidenceItem(
        user_id=user.id,
        title=title or filename,
        description=description,
        category=category,
        source_platform="upload",
        file_name=filename,
        mime_type=detected_type,
        file_size=len(file_bytes),
        upload_state="uploading",
        verification_status="pending",
        created_by=user.id,
    )
    db.add(item)
    db.flush()

    try:
        s3 = get_s3_service()
        result = s3.upload_file(io.BytesIO(file_bytes), filename, detected_type, folder=f"evidence/{user.username}")
        item.file_key = result["key"]
        item.url = result["url"]
        item.upload_state = "processing"
        db.commit()

        from app.tasks.evidence_tasks import process_evidence_upload
        process_evidence_upload.delay(item.id)

        log_activity(db, "evidence.upload", user_id=user.id, resource_type="evidence", resource_id=item.id)
        return item
    except Exception as e:
        item.upload_state = "failed"
        item.verification_status = "failed"
        db.commit()
        create_notification(db, user.id, "upload_failed", "Upload Failed", f"Failed to upload {filename}: {str(e)}")
        raise bad_request("Upload failed. Please try again.", {"error": str(e)})


def list_evidence(db: Session, user_id: int, include_deleted: bool = False) -> list[EvidenceItem]:
    q = db.query(EvidenceItem).filter(EvidenceItem.user_id == user_id)
    if not include_deleted:
        q = q.filter(EvidenceItem.is_deleted == False)
    return q.order_by(EvidenceItem.created_at.desc()).all()


def get_evidence(db: Session, evidence_id: int, user_id: int) -> EvidenceItem:
    item = db.query(EvidenceItem).filter(EvidenceItem.id == evidence_id, EvidenceItem.user_id == user_id).first()
    if not item:
        raise not_found("Evidence", str(evidence_id))
    return item


def soft_delete_evidence(db: Session, user: User, evidence_id: int) -> None:
    item = get_evidence(db, evidence_id, user.id)
    item.is_deleted = True
    item.deleted_at = datetime.now(timezone.utc)
    item.upload_state = "deleted"
    db.commit()
    log_activity(db, "evidence.delete", user_id=user.id, resource_type="evidence", resource_id=evidence_id)


def restore_evidence(db: Session, user: User, evidence_id: int) -> EvidenceItem:
    item = db.query(EvidenceItem).filter(
        EvidenceItem.id == evidence_id,
        EvidenceItem.user_id == user.id,
        EvidenceItem.is_deleted == True,
    ).first()
    if not item:
        raise not_found("Deleted evidence", str(evidence_id))

    if item.deleted_at:
        days = (datetime.now(timezone.utc) - item.deleted_at.replace(tzinfo=timezone.utc)).days
        if days > settings.EVIDENCE_RESTORE_DAYS:
            raise bad_request(f"Evidence can only be restored within {settings.EVIDENCE_RESTORE_DAYS} days.")

    item.is_deleted = False
    item.deleted_at = None
    item.upload_state = "verified" if item.verification_status == "verified" else "processing"
    db.commit()
    log_activity(db, "evidence.restore", user_id=user.id, resource_type="evidence", resource_id=evidence_id)
    return item
