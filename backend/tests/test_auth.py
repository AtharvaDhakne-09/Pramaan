import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from main import app
from app.core.database import Base, get_db
from app.core.security import get_password_hash
from app.models import EvidenceItem, User, Profile, PrivacySettings

SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture(autouse=True)
def setup_db():
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture
def db():
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()


@pytest.fixture
def client(db):
    def override_get_db():
        try:
            yield db
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


@pytest.fixture
def test_user(db):
    user = User(
        username="testuser",
        email="test@pramaan.ai",
        hashed_password=get_password_hash("password123"),
        full_name="Test User",
        role="creator",
        is_email_verified=True,
    )
    db.add(user)
    db.flush()
    db.add(Profile(user_id=user.id))
    db.add(PrivacySettings(user_id=user.id))
    db.commit()
    db.refresh(user)
    return user


def test_health(client):
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "healthy"


def test_register(client):
    res = client.post("/api/v1/auth/register", json={
        "username": "newuser",
        "email": "new@pramaan.ai",
        "password": "password123",
        "full_name": "New User",
        "role": "creator",
    })
    assert res.status_code == 200
    data = res.json()
    assert "access_token" in data
    assert data["user"]["username"] == "newuser"


def test_register_rejects_privileged_or_unknown_roles(client):
    response = client.post("/api/v1/auth/register", json={
        "username": "admintry",
        "email": "admintry@pramaan.ai",
        "password": "password123",
        "full_name": "Role Attempt",
        "role": "administrator",
    })
    assert response.status_code == 422


def test_passport_exposes_only_public_evidence_fields(client, db, test_user):
    test_user.profile.contact_email = "private@example.com"
    db.add_all([
        EvidenceItem(
            user_id=test_user.id,
            title="Public repository",
            category="repository",
            source_platform="github",
            url="https://github.com/testuser/public-repo",
            visibility="public",
            verification_status="analysed",
            file_key="internal/private-key",
        ),
        EvidenceItem(
            user_id=test_user.id,
            title="Public document",
            category="certificate",
            source_platform="upload",
            url="http://minio/public-document.pdf",
            visibility="public",
            file_key="internal/public-document-key",
        ),
        EvidenceItem(
            user_id=test_user.id,
            title="Private certificate",
            category="certificate",
            source_platform="upload",
            url="http://minio/private-certificate.pdf",
            visibility="private",
            file_key="internal/certificate-key",
        ),
    ])
    db.commit()

    response = client.get("/api/v1/passport/testuser")
    assert response.status_code == 200
    payload = response.json()
    assert len(payload["evidence_items"]) == 2
    public_item = next(item for item in payload["evidence_items"] if item["title"] == "Public repository")
    public_document = next(item for item in payload["evidence_items"] if item["title"] == "Public document")
    assert public_item["url"] == "https://github.com/testuser/public-repo"
    assert public_document["url"].startswith("http")
    assert "/api/v1/passport/testuser/evidence/" in public_document["url"]
    assert public_document["url"].endswith("/file")
    assert "file_key" not in public_item
    assert "file_key" not in public_document
    assert "private@example.com" not in response.text
    assert "private-certificate.pdf" not in response.text


def test_private_passport_is_not_public(client, db, test_user):
    test_user.privacy_settings.passport_visibility = "private"
    db.commit()
    response = client.get("/api/v1/passport/testuser")
    assert response.status_code == 403


def test_hidden_evidence_is_omitted_from_public_passport(client, db, test_user):
    test_user.privacy_settings.hidden_evidence = True
    db.add(EvidenceItem(
        user_id=test_user.id,
        title="Public item hidden by setting",
        category="repository",
        source_platform="github",
        url="https://github.com/testuser/repo",
        visibility="public",
    ))
    db.commit()
    response = client.get("/api/v1/passport/testuser")
    assert response.status_code == 200
    assert response.json()["evidence_items"] == []


def test_public_file_redirect_requires_public_evidence(client, db, test_user, monkeypatch):
    item = EvidenceItem(
        user_id=test_user.id,
        title="Public PDF",
        category="certificate",
        source_platform="upload",
        visibility="public",
        file_key="evidence/testuser/public.pdf",
    )
    db.add(item)
    db.commit()
    monkeypatch.setattr(
        "app.api.v1.passport.get_s3_service",
        lambda: type("FakeS3", (), {"generate_presigned_url": lambda self, key, expires_in: "https://signed.example/file"})(),
    )

    response = client.get(
        f"/api/v1/passport/testuser/evidence/{item.id}/file",
        follow_redirects=False,
    )
    assert response.status_code == 307
    assert response.headers["location"] == "https://signed.example/file"

    test_user.privacy_settings.hidden_evidence = True
    db.commit()
    hidden = client.get(
        f"/api/v1/passport/testuser/evidence/{item.id}/file",
        follow_redirects=False,
    )
    assert hidden.status_code == 404


def test_login(client, test_user):
    res = client.post("/api/v1/auth/login", json={
        "username_or_email": "testuser",
        "password": "password123",
    })
    assert res.status_code == 200
    assert res.json()["user"]["username"] == "testuser"


def test_login_invalid(client, test_user):
    res = client.post("/api/v1/auth/login", json={
        "username_or_email": "testuser",
        "password": "wrongpassword",
    })
    assert res.status_code == 401


def test_check_username(client):
    res = client.get("/api/v1/auth/check-username/available_user")
    assert res.status_code == 200
    assert res.json()["available"] is True


def test_passport_not_found(client):
    res = client.get("/api/v1/passport/nonexistent")
    assert res.status_code == 404


def test_oauth_status_reports_dev_fallback(monkeypatch, client):
    monkeypatch.setattr("app.services.oauth_service.settings.ENVIRONMENT", "development")
    monkeypatch.setattr("app.services.oauth_service.settings.GITHUB_CLIENT_ID", "")
    monkeypatch.setattr("app.services.oauth_service.settings.GITHUB_CLIENT_SECRET", "")
    monkeypatch.setattr("app.services.oauth_service.settings.GOOGLE_CLIENT_ID", "")
    monkeypatch.setattr("app.services.oauth_service.settings.GOOGLE_CLIENT_SECRET", "")
    res = client.get("/api/v1/auth/oauth/status")
    assert res.status_code == 200
    assert res.json()["data"]["github"] is True
    assert res.json()["data"]["google"] is True


def test_oauth_login_redirects_to_frontend_callback_in_dev(monkeypatch, client):
    monkeypatch.setattr("app.services.oauth_service.settings.ENVIRONMENT", "development")
    monkeypatch.setattr("app.services.oauth_service.settings.GITHUB_CLIENT_ID", "")
    monkeypatch.setattr("app.services.oauth_service.settings.GITHUB_CLIENT_SECRET", "")
    res = client.get("/api/v1/auth/oauth/github/login", follow_redirects=False)
    assert res.status_code == 307
    assert res.headers["location"].startswith("http://localhost:3000/auth/callback?")
