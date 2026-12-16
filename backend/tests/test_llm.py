from app.services import llm_service


def test_llm_disabled_returns_none(monkeypatch):
    monkeypatch.setattr(llm_service.settings, "LLM_ENABLED", False)
    monkeypatch.setattr(llm_service.settings, "LLM_BASE_URL", "http://localhost:11434/v1")
    assert llm_service.chat([{"role": "user", "content": "hi"}]) is None
    assert llm_service.llm_enabled() is False


def test_llm_offline_returns_none(monkeypatch):
    monkeypatch.setattr(llm_service.settings, "LLM_ENABLED", True)
    monkeypatch.setattr(
        llm_service.settings,
        "LLM_BASE_URL",
        "http://127.0.0.1:1/v1",  # nothing listens on port 1
    )
    result = llm_service.chat([{"role": "user", "content": "hello"}], max_tokens=8)
    assert result is None


def test_status_when_disabled(monkeypatch):
    monkeypatch.setattr(llm_service.settings, "LLM_ENABLED", False)
    status = llm_service.is_available()
    assert status["enabled"] is False
    assert status["available"] is False