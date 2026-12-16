from app.schemas.schemas import ProjectCreateRequest


def test_project_create_request_uses_isolated_technologies_list() -> None:
    first = ProjectCreateRequest(title="First")
    second = ProjectCreateRequest(title="Second")

    first.technologies.append("python")

    assert first.technologies == ["python"]
    assert second.technologies == []
