import pytest
from pydantic import ValidationError

from app.schemas.schemas import ProjectCreateRequest


def test_project_create_request_uses_isolated_technologies_list() -> None:
    first = ProjectCreateRequest(title="First")
    second = ProjectCreateRequest(title="Second")

    first.technologies.append("python")

    assert first.technologies == ["python"]
    assert second.technologies == []


def test_project_repository_url_must_be_canonical_github_https():
    request = ProjectCreateRequest(
        title="Example",
        repo_url="https://github.com/owner/repository.git",
        deployment_url="https://example.com/demo",
    )
    assert request.repo_url == "https://github.com/owner/repository"

    with pytest.raises(ValidationError):
        ProjectCreateRequest(title="Invalid", repo_url="https://github.com.evil.test/owner/repo")

    with pytest.raises(ValidationError):
        ProjectCreateRequest(title="Invalid", repo_url="javascript:alert(1)")
