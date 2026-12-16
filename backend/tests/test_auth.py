import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from main import app
from app.core.database import Base, get_db
from app.core.security import get_password_hash
from app.models import User, Profile, PrivacySettings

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
