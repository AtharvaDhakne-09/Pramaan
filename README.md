# Pramaan (प्रमाण) — Production SaaS

**Don't Claim. Prove.**

AI-powered evidence-based professional reputation platform.

## Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, React, Tailwind CSS, Framer Motion |
| Backend | FastAPI, SQLAlchemy, Pydantic v2 |
| Database | PostgreSQL + pgvector |
| Cache / Jobs | Redis, Celery |
| Storage | AWS S3 (MinIO locally) |
| Containers | Docker Compose |

## Quick Start

### Prerequisites
- Docker & Docker Compose
- Node.js 18+ (optional, for local frontend dev)

### 1. Configure environment

```bash
cp .env.example .env
```

### 2. Start all services

```bash
docker compose up --build
```

Services:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs
- **MinIO Console**: http://localhost:9001

### 3. Demo accounts

| Role | Username | Password |
|------|----------|----------|
| Creator | `atharva` | `password123` |
| Recruiter | `recruiter_demo` | `password123` |

Public passport: http://localhost:3000/u/atharva

## Architecture

```
Evidence → AI Agents (analysis) → Deterministic Scoring → Reputation Score
```

AI agents analyze and structure data. Reputation scores are **never** assigned by LLM opinion.

## API

All endpoints under `/api/v1/`:

- `POST /auth/register` — Register with email/password
- `POST /auth/login` — Login, returns JWT + refresh token
- `GET /passport/{username}` — Public passport
- `GET /dashboard/overview` — Creator dashboard (auth required)
- `POST /evidence/upload` — Upload evidence to S3 (auth required)
- `GET /recruiter/search` — Search candidates (recruiter role)

See full docs at `/docs`.

## Development (without Docker)

### Backend

```bash
cd backend
pip install -r requirements.txt
# Local development uses SQLite by default; Redis/MinIO are optional for the base auth experience
python -m app.seed.seed_data
uvicorn main:app --reload
celery -A app.tasks.celery_app worker --loglevel=info
```

### Frontend

```bash
cd frontend
npm install
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1 npm run dev
```

## Testing

```bash
cd backend
pytest tests/ -v
```

## Deployment

1. Set production env vars (SECRET_KEY, DATABASE_URL, S3 credentials, SMTP)
2. `docker compose -f docker-compose.yml up -d`
3. Point Cloudflare CDN to frontend
4. Configure HTTPS via Cloudflare or reverse proxy

## Project Structure

```
Pramaan/
├── backend/
│   ├── app/
│   │   ├── api/v1/       # REST endpoints
│   │   ├── agents/       # AI analysis agents
│   │   ├── engine/       # Deterministic scoring
│   │   ├── models/       # SQLAlchemy models
│   │   ├── services/     # Business logic
│   │   └── tasks/        # Celery background jobs
│   └── tests/
├── frontend/
│   └── src/
│       ├── app/          # Next.js pages
│       ├── components/   # UI components
│       ├── contexts/     # Auth context
│       └── lib/          # API client
└── docker-compose.yml
```

## License

Proprietary — Pramaan SaaS
