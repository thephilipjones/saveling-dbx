# Saveling

A family financial literacy app that helps parents manage allowances and teach children the power of saving, spending, and giving. Built as a Databricks App with React + FastAPI + Lakebase.

## Architecture

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Zustand, React Router
- **Backend**: FastAPI (Python), asyncpg
- **Database**: Lakebase (Autoscaling PostgreSQL on Databricks)
- **Deployment**: Databricks Apps

## Prerequisites

- Python 3.12+ with [uv](https://docs.astral.sh/uv/)
- Node.js 20+
- [Databricks CLI](https://docs.databricks.com/aws/en/dev-tools/cli/install) v0.285+
- psql client (`brew install postgresql@16` on macOS)
- An FE-VM serverless workspace with Lakebase enabled

## Local Development

### 1. Authenticate

```bash
databricks auth login --host <workspace-url> --profile <profile-name>
```

### 2. Database Setup

Create the Lakebase project (first time only):

```bash
databricks postgres create-project saveling \
  --json '{"spec": {"display_name": "Saveling"}}' \
  -p <profile>
```

Apply schema and seed data:

```bash
export DATABRICKS_PROFILE=<profile>
export LAKEBASE_PROJECT=saveling
uv run python setup_db.py --seed
```

To reset (drop and recreate):

```bash
uv run python setup_db.py --reset --seed
```

### 3. Set Environment Variables

```bash
export DATABRICKS_PROFILE=<profile>
export PGHOST=$(databricks postgres list-endpoints projects/saveling/branches/production -p <profile> -o json | python3 -c "import sys, json; print(json.load(sys.stdin)[0]['status']['hosts']['host'])")
export PGUSER=$(databricks current-user me -p <profile> -o json | python3 -c "import sys, json; print(json.load(sys.stdin)['userName'])")
export PGDATABASE=saveling
export PGPORT=5432
```

### 4. Start Backend

```bash
uv run uvicorn app:app --reload --port 8000
```

### 5. Start Frontend

```bash
cd frontend
npm install   # first time
npm run dev   # Vite on :5173, proxies /api to :8000
```

Visit http://localhost:5173. Demo login: handle `smiths`, password `demo123`.

## Deploy to Databricks Apps

### 1. Build Frontend

```bash
cd frontend && npm run build && cd ..
```

### 2. Create App

```bash
databricks apps create saveling --description "Family financial literacy app" -p <profile>
```

### 3. Upload Code

```bash
databricks sync . /Users/<email>/saveling-dbx \
  --exclude node_modules --exclude .venv --exclude __pycache__ \
  --exclude .git --exclude "frontend/src" --exclude "frontend/public" \
  -p <profile>
```

### 4. Deploy

```bash
databricks apps deploy saveling \
  --source-code-path /Workspace/Users/<email>/saveling-dbx \
  -p <profile>
```

### 5. Redeploy

The app connects to Lakebase Autoscaling directly via OAuth — no UI database resource step needed. The endpoint hostname is baked into `app.yaml` and the service principal role is created by `setup_db.py`.

## Project Structure

```
saveling-dbx/
├── app.yaml              # Databricks app config
├── app.py                # FastAPI entry point
├── setup_db.py           # Database setup script
├── server/
│   ├── config.py         # Dual-mode Databricks auth
│   ├── db.py             # Lakebase connection pool
│   ├── auth.py           # JWT + bcrypt auth
│   ├── models.py         # Pydantic models
│   ├── routes/           # API endpoint handlers
│   └── services/         # Business logic + SQL
├── sql/
│   ├── schema.sql        # Database DDL
│   └── seed.sql          # Demo data
└── frontend/
    ├── vite.config.ts
    └── src/
        ├── App.tsx
        ├── components/   # React UI components
        ├── services/     # API client
        ├── stores/       # Zustand state
        ├── lib/          # Utilities
        └── types/        # TypeScript interfaces
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Create family + first adult |
| POST | `/api/auth/login` | Login with handle + password |
| GET | `/api/profiles` | List family profiles |
| POST | `/api/profiles` | Create profile (auto-creates buckets for children) |
| PUT | `/api/profiles/:id` | Rename profile |
| DELETE | `/api/profiles/:id` | Soft-delete profile |
| GET | `/api/buckets/:userId` | List user's buckets with balances |
| POST | `/api/buckets` | Create bucket for user |
| PUT | `/api/buckets/:id` | Rename bucket |
| DELETE | `/api/buckets/:id` | Delete bucket (zero balance required) |
| POST | `/api/transactions` | Create deposit or withdrawal |
| GET | `/api/dashboard` | Adult dashboard (all children + recent txns) |
| GET | `/api/dashboard/child/:id` | Child dashboard (own buckets + txns) |
| GET | `/api/health` | Health check |

## Seed Data

The demo family "The Smiths" (handle: `smiths`, password: `demo123`) includes:
- Adults: Philip, Rachel
- Children: Max (Spend $16.50, Save $10.00, Give $5.00) and Emma (Spend $13.00, Save $8.00, Give $4.00)
- Sample transactions showing deposits and withdrawals
