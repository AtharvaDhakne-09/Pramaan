from fastapi import APIRouter, Depends, File, Form, UploadFile
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.core.deps import require_email_verified
from app.core.exceptions import bad_request
from app.models import User
from app.schemas.schemas import APIResponse, EvidenceResponse
from app.services import evidence_service
from app.services.s3_service import get_s3_service

router = APIRouter(prefix="/evidence", tags=["Evidence"])


@router.get("/me")
def list_my_evidence(user: User = Depends(require_email_verified), db: Session = Depends(get_db)):
    items = evidence_service.list_evidence(db, user.id)
    return APIResponse(data=[EvidenceResponse.model_validate(i) for i in items])


@router.post("/upload")
async def upload_evidence(
    file: UploadFile = File(...),
    title: str = Form(""),
    description: str = Form(""),
    category: str = Form("upload"),
    user: User = Depends(require_email_verified),
    db: Session = Depends(get_db),
):
    content = await file.read(settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024 + 1)
    item = evidence_service.upload_evidence(
        db, user, content, file.filename or "upload.bin",
        file.content_type or "application/octet-stream",
        title, description, category,
    )
    return APIResponse(message="Upload started", data=EvidenceResponse.model_validate(item))


@router.get("/{evidence_id}")
def get_evidence(evidence_id: int, user: User = Depends(require_email_verified), db: Session = Depends(get_db)):
    item = evidence_service.get_evidence(db, evidence_id, user.id)
    return APIResponse(data=EvidenceResponse.model_validate(item))


@router.delete("/{evidence_id}")
def delete_evidence(evidence_id: int, user: User = Depends(require_email_verified), db: Session = Depends(get_db)):
    evidence_service.soft_delete_evidence(db, user, evidence_id)
    return APIResponse(message="Evidence deleted. Can be restored within 30 days.")


@router.get("/{evidence_id}/preview-url")
def get_evidence_preview_url(evidence_id: int, user: User = Depends(require_email_verified), db: Session = Depends(get_db)):
    item = evidence_service.get_evidence(db, evidence_id, user.id)
    if not item.file_key:
        raise bad_request("No file attached to this evidence item.")
    s3 = get_s3_service()
    url = s3.generate_presigned_url(item.file_key, expires_in=3600)
    return APIResponse(data={"url": url, "mime_type": item.mime_type, "file_name": item.file_name})


@router.post("/{evidence_id}/restore")
def restore_evidence(evidence_id: int, user: User = Depends(require_email_verified), db: Session = Depends(get_db)):
    item = evidence_service.restore_evidence(db, user, evidence_id)
    return APIResponse(message="Evidence restored", data=EvidenceResponse.model_validate(item))
