"""
GitHub Analytics Service
Fetches repos, contribution streaks, language stats, and maps
them to VerifiedSkill records using the stored OAuth token.
"""
from __future__ import annotations

import datetime
from collections import defaultdict
from typing import Any

import httpx
from sqlalchemy.orm import Session

from app.models import ConnectedAccount, Project, VerifiedSkill

# ── Language → (skill_name, domain) mapping ─────────────────────────────────

LANGUAGE_SKILL_MAP: dict[str, tuple[str, str]] = {
    # Backend
    "Python":     ("Python",     "Backend"),
    "Go":         ("Go",         "Backend"),
    "Rust":       ("Rust",       "Backend"),
    "Java":       ("Java",       "Backend"),
    "Kotlin":     ("Kotlin",     "Backend"),
    "Ruby":       ("Ruby",       "Backend"),
    "PHP":        ("PHP",        "Backend"),
    "C":          ("C",          "Systems"),
    "C++":        ("C++",        "Systems"),
    "C#":         ("C#",         "Backend"),
    "Scala":      ("Scala",      "Backend"),
    # Frontend
    "JavaScript": ("JavaScript", "Frontend"),
    "TypeScript": ("TypeScript", "Frontend"),
    "Dart":       ("Dart",       "Mobile"),
    "Swift":      ("Swift",      "Mobile"),
    "HTML":       ("HTML/CSS",   "Frontend"),
    "CSS":        ("HTML/CSS",   "Frontend"),
    # Data / ML
    "Jupyter Notebook": ("Data Science", "AI/ML"),
    "R":          ("R",          "AI/ML"),
    # DevOps / Infra
    "Shell":      ("Shell/Bash", "DevOps"),
    "Dockerfile": ("Docker",     "DevOps"),
    "HCL":        ("Terraform",  "DevOps"),
    # DB / Query
    "PLpgSQL":    ("PostgreSQL", "Database"),
    "PLSQL":      ("Oracle SQL", "Database"),
}

GITHUB_GRAPHQL_URL = "https://api.github.com/graphql"


def _auth_headers(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}", "Accept": "application/json"}


# ── Contribution stats (GraphQL) ─────────────────────────────────────────────

def _graphql_contributions(token: str, login: str) -> dict[str, Any]:
    """Fetch last-year contribution stats via GraphQL."""
    query = """
    query($login: String!) {
      user(login: $login) {
        contributionsCollection {
          totalCommitContributions
          totalPullRequestContributions
          totalIssueContributions
          totalRepositoryContributions
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
              }
            }
          }
        }
      }
    }
    """
    try:
        with httpx.Client(timeout=15) as client:
            resp = client.post(
                GITHUB_GRAPHQL_URL,
                headers=_auth_headers(token),
                json={"query": query, "variables": {"login": login}},
            )
        data = resp.json()
        col = (
            data.get("data", {})
            .get("user", {})
            .get("contributionsCollection", {})
        )
        calendar = col.get("contributionCalendar", {})
        return {
            "total_commits": col.get("totalCommitContributions", 0),
            "total_prs": col.get("totalPullRequestContributions", 0),
            "total_issues": col.get("totalIssueContributions", 0),
            "total_contributions": calendar.get("totalContributions", 0),
            "weeks": calendar.get("weeks", []),
        }
    except Exception:  # noqa: BLE001
        return {"total_commits": 0, "total_prs": 0, "total_issues": 0,
                "total_contributions": 0, "weeks": []}


def _compute_streak(weeks: list[dict]) -> dict[str, int]:
    """Compute current and longest streak from calendar weeks."""
    days: list[int] = []
    for week in weeks:
        for day in week.get("contributionDays", []):
            days.append(day.get("contributionCount", 0))

    current_streak = 0
    longest_streak = 0
    run = 0
    for count in reversed(days):
        if count > 0:
            current_streak += 1
        else:
            break
    for count in days:
        if count > 0:
            run += 1
            longest_streak = max(longest_streak, run)
        else:
            run = 0

    return {"current_streak": current_streak, "longest_streak": longest_streak}


# ── Language aggregation ─────────────────────────────────────────────────────

def _fetch_repo_languages(token: str, owner: str, repo_name: str) -> dict[str, int]:
    """GET /repos/:owner/:repo/languages — returns {Language: bytes}."""
    try:
        with httpx.Client(timeout=10) as client:
            resp = client.get(
                f"https://api.github.com/repos/{owner}/{repo_name}/languages",
                headers=_auth_headers(token),
            )
        if resp.status_code == 200:
            return resp.json()
    except Exception:  # noqa: BLE001
        pass
    return {}


def aggregate_languages(token: str, repos: list[dict]) -> dict[str, int]:
    """Return {language: total_bytes} across all non-fork, non-archived repos."""
    totals: dict[str, int] = defaultdict(int)
    for repo in repos:
        if repo.get("fork") or repo.get("archived"):
            continue
        owner = (repo.get("owner") or {}).get("login", "")
        name = repo.get("name", "")
        if not owner or not name:
            continue
        langs = _fetch_repo_languages(token, owner, name)
        for lang, byt in langs.items():
            totals[lang] += byt
    return dict(totals)


def language_percentages(lang_bytes: dict[str, int]) -> dict[str, float]:
    """Convert raw byte counts to percentage breakdown."""
    total = sum(lang_bytes.values()) or 1
    return {lang: round(byt / total * 100, 1) for lang, byt in
            sorted(lang_bytes.items(), key=lambda x: -x[1])}


# ── Skill record builder ─────────────────────────────────────────────────────

def build_skill_records(
    db: Session,
    user_id: int,
    lang_pct: dict[str, float],
    evidence_ids: list[int],
) -> list[VerifiedSkill]:
    """
    Upsert VerifiedSkill rows derived from GitHub language stats.
    Confidence = min(95, 50 + pct * 0.9) so heavier usage → higher score.
    """
    created: list[VerifiedSkill] = []
    seen_skills: set[str] = set()

    for lang, pct in lang_pct.items():
        mapping = LANGUAGE_SKILL_MAP.get(lang)
        if not mapping:
            continue
        skill_name, domain = mapping
        if skill_name in seen_skills:
            continue
        seen_skills.add(skill_name)

        confidence = min(95, int(50 + pct * 0.9))

        existing = db.query(VerifiedSkill).filter(
            VerifiedSkill.user_id == user_id,
            VerifiedSkill.skill_name == skill_name,
        ).first()

        if existing:
            existing.confidence_score = max(existing.confidence_score, confidence)
            existing.evidence_count = len(evidence_ids)
            existing.evidence_ids = list(set((existing.evidence_ids or []) + evidence_ids))
        else:
            skill = VerifiedSkill(
                user_id=user_id,
                skill_name=skill_name,
                domain=domain,
                confidence_score=confidence,
                evidence_count=len(evidence_ids),
                evidence_ids=evidence_ids,
                created_by=user_id,
            )
            db.add(skill)
            created.append(skill)

    db.commit()
    return created


# ── Project auto-import ──────────────────────────────────────────────────────

def import_top_repos_as_projects(
    db: Session,
    user_id: int,
    token: str,
    repos: list[dict],
    max_repos: int = 8,
) -> list[Project]:
    """
    Import top repos (by stars + recency) as Project records.
    Skips repos that already exist (matched by repo_url).
    """
    from app.agents.project_agent import ProjectIntelligenceAgent
    from app.models import User

    def _rank(r: dict) -> tuple:
        stars = r.get("stargazers_count", 0)
        pushed = r.get("pushed_at") or "1970-01-01T00:00:00Z"
        return (-stars, pushed)

    top = sorted([r for r in repos if not r.get("fork")], key=_rank)[:max_repos]
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        return []

    created: list[Project] = []
    for repo in top:
        repo_url = repo.get("html_url", "")
        if not repo_url:
            continue

        existing = db.query(Project).filter(
            Project.user_id == user_id,
            Project.repo_url == repo_url,
            Project.is_deleted == False,
        ).first()
        if existing:
            continue

        owner = (repo.get("owner") or {}).get("login", "")
        name = repo.get("name", "")
        tech = list(_fetch_repo_languages(token, owner, name).keys())[:10]
        if not tech and repo.get("language"):
            tech = [repo["language"]]

        project = ProjectIntelligenceAgent.analyze_repository(
            db=db,
            user=user,
            title=repo.get("name", "Untitled"),
            repo_url=repo_url,
            tech=tech,
            description=repo.get("description") or "",
        )
        created.append(project)

    return created


# ── Master fetch function ────────────────────────────────────────────────────

def fetch_github_analytics(
    token: str,
    repos: list[dict],
    conn: ConnectedAccount,
) -> dict[str, Any]:
    """
    Full analytics pipeline:
    1. Resolve authenticated user login
    2. Fetch contribution stats + streak via GraphQL
    3. Aggregate language bytes → percentages
    Returns a metrics dict ready to store in ConnectedAccount.metrics.
    """
    login = conn.handle
    try:
        with httpx.Client(timeout=10) as client:
            me = client.get("https://api.github.com/user", headers=_auth_headers(token)).json()
        login = me.get("login", conn.handle)
    except Exception:  # noqa: BLE001
        pass

    contrib = _graphql_contributions(token, login)
    streak = _compute_streak(contrib.pop("weeks", []))

    lang_bytes = aggregate_languages(token, repos)
    lang_pct = language_percentages(lang_bytes)

    total_stars = sum(r.get("stargazers_count", 0) for r in repos)
    total_forks = sum(r.get("forks_count", 0) for r in repos)

    return {
        "login": login,
        "public_repos": len(repos),
        "total_stars": total_stars,
        "total_forks": total_forks,
        "current_streak_days": streak["current_streak"],
        "longest_streak_days": streak["longest_streak"],
        "top_languages": lang_pct,
        "source": "oauth",
        **contrib,
        "synced_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    }


# ── Single Repository Intelligence ──────────────────────────────────────────

def analyze_single_repo(
    repo_url: str,
    token: str | None = None,
    username: str | None = None,
) -> dict[str, Any]:
    """
    Extract repository metadata, language breakdown, and contributor statistics
    directly from a GitHub repository URL.
    """
    import re
    cleaned_url = repo_url.strip().rstrip("/")
    if cleaned_url.endswith(".git"):
        cleaned_url = cleaned_url[:-4]
    
    match = re.search(r"github\.com/([^/]+)/([^/]+)", cleaned_url)
    if not match:
        return {}
    
    owner, repo_name = match.group(1), match.group(2)
    headers = _auth_headers(token) if token else {"Accept": "application/json"}
    
    repo_info = {}
    lang_pct = {}
    user_commits = 0
    total_commits = 0
    additions = 0
    deletions = 0
    contribution_percentage = 0.0
    is_top_contributor = False
    topics = []
    
    try:
        with httpx.Client(timeout=10) as client:
            # 1. Basic Repo Info
            resp = client.get(f"https://api.github.com/repos/{owner}/{repo_name}", headers=headers)
            if resp.status_code == 200:
                repo_info = resp.json()
                topics = repo_info.get("topics", [])
            
            # 2. Languages
            lang_resp = client.get(f"https://api.github.com/repos/{owner}/{repo_name}/languages", headers=headers)
            if lang_resp.status_code == 200:
                raw_bytes = lang_resp.json()
                lang_pct = language_percentages(raw_bytes)
            
            # 3. Contributors / Stats
            stats_resp = client.get(f"https://api.github.com/repos/{owner}/{repo_name}/stats/contributors", headers=headers)
            if stats_resp.status_code == 200 and isinstance(stats_resp.json(), list):
                contributors_data = stats_resp.json()
                for item in contributors_data:
                    c_author = (item.get("author") or {}).get("login", "")
                    c_commits = item.get("total", 0)
                    total_commits += c_commits
                    
                    target_match = (
                        (username and c_author.lower() == username.lower()) or
                        (c_author.lower() == owner.lower()) or
                        (not username and c_commits > user_commits)
                    )
                    if target_match and (c_commits >= user_commits or username):
                        user_commits = c_commits
                        for w in item.get("weeks", []):
                            additions += w.get("a", 0)
                            deletions += w.get("d", 0)
                        if c_author.lower() == owner.lower():
                            is_top_contributor = True

            # Fallback if stats API is empty or 202 accepted
            if total_commits == 0:
                contrib_resp = client.get(f"https://api.github.com/repos/{owner}/{repo_name}/contributors", headers=headers)
                if contrib_resp.status_code == 200 and isinstance(contrib_resp.json(), list):
                    contribs = contrib_resp.json()
                    for c in contribs:
                        c_commits = c.get("contributions", 0)
                        total_commits += c_commits
                        if username and c.get("login", "").lower() == username.lower():
                            user_commits = c_commits
                    if user_commits == 0 and contribs:
                        user_commits = contribs[0].get("contributions", 0)

            if total_commits > 0:
                contribution_percentage = round((user_commits / total_commits) * 100, 1)
            else:
                contribution_percentage = 100.0 if not username or username.lower() == owner.lower() else 50.0

    except Exception:  # noqa: BLE001
        pass

    return {
        "repo_name": repo_name,
        "owner": owner,
        "repo_url": f"https://github.com/{owner}/{repo_name}",
        "stars": repo_info.get("stargazers_count", 0),
        "forks": repo_info.get("forks_count", 0),
        "open_issues": repo_info.get("open_issues_count", 0),
        "topics": topics,
        "languages": lang_pct,
        "user_commits": user_commits,
        "total_commits": total_commits,
        "additions": additions,
        "deletions": deletions,
        "contribution_percentage": min(100.0, contribution_percentage),
        "is_top_contributor": is_top_contributor or contribution_percentage >= 50.0,
    }

