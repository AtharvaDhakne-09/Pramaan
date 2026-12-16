from app.services.evidence_service import _detect_content_type


def test_detects_pdf_from_signature_not_filename():
    assert _detect_content_type(b"%PDF-1.7\nproof", "proof.exe") == "application/pdf"


def test_rejects_unknown_content_signature():
    assert _detect_content_type(b"not a supported file", "proof.pdf") == "application/octet-stream"


def test_detects_png_signature():
    assert _detect_content_type(b"\x89PNG\r\n\x1a\ncontent", "proof.png") == "image/png"
