from app.services.github_analytics_service import analyze_single_repo


def test_analyze_single_repo_structure():
    # Verify analyze_single_repo returns a structured dict even for non-existent or dummy repo URL
    res = analyze_single_repo("https://github.com/pramaan/sample-repo")
    assert isinstance(res, dict)
    assert "repo_name" in res
    assert "stars" in res
    assert "languages" in res
    assert "contribution_percentage" in res
    assert "user_commits" in res
