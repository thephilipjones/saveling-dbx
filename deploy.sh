#!/usr/bin/env bash
# Idempotent deploy script for Saveling.
# Usage: ./deploy.sh [--profile <profile>] [--seed] [--skip-build] [--skip-db]
set -euo pipefail

# Load .env for defaults (does not override existing env vars)
if [[ -f .env ]]; then
  set -a; source .env; set +a
fi

APP_NAME="saveling"
LAKEBASE_PROJECT="saveling"
LAKEBASE_BRANCH="production"
LAKEBASE_ENDPOINT="primary"

SEED=false
SKIP_BUILD=false
SKIP_DB=false

# ── Arg parsing ──────────────────────────────────────────────────────────────
while [[ $# -gt 0 ]]; do
  case $1 in
    --profile)    DATABRICKS_PROFILE="$2"; shift 2 ;;
    --seed)       SEED=true; shift ;;
    --skip-build) SKIP_BUILD=true; shift ;;
    --skip-db)    SKIP_DB=true; shift ;;
    *) echo "Unknown argument: $1"; exit 1 ;;
  esac
done

# ── Prompt helper: uses env var if set, otherwise asks ───────────────────────
ask() {
  local var="$1" prompt="$2" default="$3"
  if [[ -n "${!var:-}" ]]; then
    echo "  ${var}=${!var} (from env)"
  else
    local input
    if [[ -n "$default" ]]; then
      read -rp "  ${prompt} [${default}]: " input
      printf -v "$var" '%s' "${input:-$default}"
    else
      read -rp "  ${prompt}: " input
      while [[ -z "$input" ]]; do
        echo "  (required)"
        read -rp "  ${prompt}: " input
      done
      printf -v "$var" '%s' "$input"
    fi
  fi
}

# ── Resolve DATABRICKS_PROFILE ───────────────────────────────────────────────
echo "── Configuration ─────────────────────────────────────────────────────"
ask DATABRICKS_PROFILE "Databricks profile" ""
export DATABRICKS_PROFILE
PROFILE="$DATABRICKS_PROFILE"

# ── Auto-detect email from Databricks CLI ────────────────────────────────────
if [[ -z "${DEPLOY_EMAIL:-}" ]]; then
  DETECTED_EMAIL=$(databricks current-user me --profile "$PROFILE" --output json \
    | python3 -c "import sys,json; print(json.load(sys.stdin)['userName'])" 2>/dev/null || true)
  if [[ -n "$DETECTED_EMAIL" ]]; then
    DEPLOY_EMAIL="$DETECTED_EMAIL"
    echo "  DEPLOY_EMAIL=${DEPLOY_EMAIL} (detected)"
  fi
fi
ask DEPLOY_EMAIL "Your Databricks email" ""

# ── Auto-detect SP_CLIENT_ID from app ────────────────────────────────────────
if [[ -z "${SP_CLIENT_ID:-}" ]]; then
  DETECTED_SP=$(databricks apps get "$APP_NAME" --profile "$PROFILE" --output json \
    | python3 -c "import sys,json; print(json.load(sys.stdin)['service_principal_client_id'])" 2>/dev/null || true)
  if [[ -n "$DETECTED_SP" ]]; then
    SP_CLIENT_ID="$DETECTED_SP"
    echo "  SP_CLIENT_ID=${SP_CLIENT_ID} (detected from app)"
  fi
fi
ask SP_CLIENT_ID "App service principal client ID" ""

SOURCE_PATH="/Workspace/Users/${DEPLOY_EMAIL}/saveling-dbx"
echo ""
echo "  Profile:     $PROFILE"
echo "  Email:       $DEPLOY_EMAIL"
echo "  SP:          $SP_CLIENT_ID"
echo "  Source path: $SOURCE_PATH"
echo "  Seed DB:     $SEED"
echo ""

# ── 1. Build frontend ─────────────────────────────────────────────────────────
if [[ "$SKIP_BUILD" == false ]]; then
  echo "── 1. Building frontend ──────────────────────────────────────────────"
  (cd frontend && npm run build)
  echo ""
fi

# ── 2. Apply database schema ──────────────────────────────────────────────────
if [[ "$SKIP_DB" == false ]]; then
  echo "── 2. Applying database schema ───────────────────────────────────────"
  SEED_FLAG=""
  [[ "$SEED" == true ]] && SEED_FLAG="--seed"
  uv run python setup_db.py --profile "$PROFILE" $SEED_FLAG
  echo ""

  echo "── 3. Granting service principal DB access ───────────────────────────"
  PGHOST=$(databricks postgres list-endpoints \
    "projects/${LAKEBASE_PROJECT}/branches/${LAKEBASE_BRANCH}" \
    --profile "$PROFILE" --output json \
    | python3 -c "import sys,json; print(json.load(sys.stdin)[0]['status']['hosts']['host'])")

  PGPASSWORD=$(databricks postgres generate-database-credential \
    "projects/${LAKEBASE_PROJECT}/branches/${LAKEBASE_BRANCH}/endpoints/${LAKEBASE_ENDPOINT}" \
    --profile "$PROFILE" --output json \
    | python3 -c "import sys,json; print(json.load(sys.stdin)['token'])")

  export PGPASSWORD
  psql "host=${PGHOST} port=5432 dbname=${LAKEBASE_PROJECT} user=${DEPLOY_EMAIL} sslmode=require" <<SQL
CREATE EXTENSION IF NOT EXISTS databricks_auth;
DO \$\$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = '${SP_CLIENT_ID}') THEN
    EXECUTE 'GRANT "${SP_CLIENT_ID}" TO "${DEPLOY_EMAIL}"';
    EXECUTE 'REVOKE ALL PRIVILEGES ON DATABASE ${LAKEBASE_PROJECT} FROM "${SP_CLIENT_ID}"';
    EXECUTE 'DROP OWNED BY "${SP_CLIENT_ID}"';
    EXECUTE 'REVOKE "${SP_CLIENT_ID}" FROM "${DEPLOY_EMAIL}"';
    EXECUTE 'DROP ROLE "${SP_CLIENT_ID}"';
  END IF;
  PERFORM databricks_create_role('${SP_CLIENT_ID}', 'SERVICE_PRINCIPAL');
END
\$\$;
GRANT CONNECT ON DATABASE ${LAKEBASE_PROJECT} TO "${SP_CLIENT_ID}";
GRANT USAGE ON SCHEMA public TO "${SP_CLIENT_ID}";
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO "${SP_CLIENT_ID}";
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO "${SP_CLIENT_ID}";
SQL
  echo "Service principal grants applied."
  echo ""
fi

# ── 4. Register app resources (idempotent) ───────────────────────────────────
echo "── 4. Registering app resources ─────────────────────────────────────"
databricks apps update "$APP_NAME" --profile "$PROFILE" --json "{
  \"resources\": [{
    \"name\": \"secret/saveling/APP_SECRET\",
    \"secret\": {
      \"scope\": \"saveling\",
      \"key\": \"APP_SECRET\",
      \"permission\": \"READ\"
    }
  }]
}" > /dev/null
echo "App resources registered."
echo ""

# ── 5. Generate requirements.txt ─────────────────────────────────────────────
echo "── 5. Generating requirements.txt from pyproject.toml ───────────────"
uv export --no-hashes --no-dev -o requirements.txt
echo ""

# ── 6. Sync code ──────────────────────────────────────────────────────────────
echo "── 6. Syncing code to workspace ─────────────────────────────────────"
databricks sync . "$SOURCE_PATH" \
  --exclude node_modules \
  --exclude .venv \
  --exclude __pycache__ \
  --exclude .git \
  --exclude .claude \
  --exclude .mcp.json \
  --exclude .ai-dev-kit \
  --exclude "frontend/src" \
  --exclude "frontend/public" \
  --profile "$PROFILE" \
  --full
echo ""

# ── 7. Upload frontend/dist (gitignored, so sync skips it) ───────────────────
echo "── 7. Uploading frontend/dist to workspace ──────────────────────────"
databricks workspace import-dir frontend/dist "$SOURCE_PATH/frontend/dist" \
  --overwrite \
  --profile "$PROFILE"
echo ""

# ── 8. Deploy app ─────────────────────────────────────────────────────────────
echo "── 8. Deploying app ─────────────────────────────────────────────────"
databricks apps deploy "$APP_NAME" \
  --source-code-path "$SOURCE_PATH" \
  --profile "$PROFILE"
echo ""

# ── Done ──────────────────────────────────────────────────────────────────────
APP_URL=$(databricks apps get "$APP_NAME" --profile "$PROFILE" --output json \
  | python3 -c "import sys,json; print(json.load(sys.stdin)['url'])")
echo "✓ Deployed: ${APP_URL}"
