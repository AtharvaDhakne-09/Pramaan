import io
import zipfile

from app.services.evidence_service import _detect_content_type
from app.services.s3_service import S3Service


def test_detects_pdf_from_signature_not_filename():
    assert _detect_content_type(b"%PDF-1.7\nproof", "proof.exe") == "application/pdf"


def test_rejects_unknown_content_signature():
    assert _detect_content_type(b"not a supported file", "proof.pdf") == "application/octet-stream"


def test_detects_png_signature():
    assert _detect_content_type(b"\x89PNG\r\n\x1a\ncontent", "proof.png") == "image/png"


def test_detects_utf8_text_file():
    assert _detect_content_type("Project notes\nBuilt with Python".encode(), "notes.txt") == "text/plain"


def test_rejects_binary_disguised_as_text():
    assert _detect_content_type(b"\xff\x00\xfe", "notes.txt") == "application/octet-stream"


def test_rejects_arbitrary_zip_disguised_as_docx():
    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, "w") as archive:
        archive.writestr("payload.txt", "not a document")
    assert _detect_content_type(buffer.getvalue(), "proof.docx") == "application/octet-stream"


def test_s3_upload_defaults_to_private_bucket(monkeypatch):
    class FakeClient:
        def __init__(self):
            self.bucket = None

        def upload_fileobj(self, file_obj, bucket, key, ExtraArgs):
            self.bucket = bucket

        def generate_presigned_url(self, operation, Params, ExpiresIn):
            self.presign_params = (operation, Params, ExpiresIn)
            return "https://external-storage.example/signed"

    service = S3Service.__new__(S3Service)
    service.client = FakeClient()
    service.presign_client = FakeClient()
    service.bucket = "private-evidence"
    service.public_bucket = "public-assets"
    private_upload = service.upload_file(io.BytesIO(b"proof"), "proof.pdf", "application/pdf")
    assert service.client.bucket == "private-evidence"
    assert private_upload["url"] is None
    assert service.generate_presigned_url("proof-key", expires_in=300) == "https://external-storage.example/signed"

    monkeypatch.setattr("app.services.s3_service.settings.S3_PUBLIC_BUCKET_URL", "https://assets.example")
    public_upload = service.upload_file(
        io.BytesIO(b"image"), "avatar.png", "image/png", folder="avatars/testuser", public=True
    )
    assert service.client.bucket == "public-assets"
    assert public_upload["url"].startswith("https://assets.example/avatars/")
