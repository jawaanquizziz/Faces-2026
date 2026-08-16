#!/usr/bin/env bash
# ===========================================================================
#  FACES 2026 — Production Deploy Script
#  Run this on your VPS:  bash deploy.sh
#  Prerequisites: git, docker, docker compose v2
# ===========================================================================

set -euo pipefail

# ─── Colors ──────────────────────────────────────────────────────────────────
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'
CYAN='\033[0;36m'; BOLD='\033[1m'; RESET='\033[0m'

info()    { echo -e "${CYAN}[INFO]${RESET}  $*"; }
success() { echo -e "${GREEN}[OK]${RESET}    $*"; }
warn()    { echo -e "${YELLOW}[WARN]${RESET}  $*"; }
error()   { echo -e "${RED}[ERROR]${RESET} $*" >&2; exit 1; }

# ─── Config ──────────────────────────────────────────────────────────────────
APP_DIR="${APP_DIR:-$(pwd)}"
GIT_BRANCH="${GIT_BRANCH:-main}"
COMPOSE_FILE="$APP_DIR/docker-compose.yml"
ENV_FILE="$APP_DIR/.env"

# ─── Step 0 — Sanity checks ──────────────────────────────────────────────────
echo -e "\n${BOLD}======================================================${RESET}"
echo -e "${BOLD}       FACES 2026 — Production Deploy Engine         ${RESET}"
echo -e "${BOLD}======================================================${RESET}\n"

command -v git        >/dev/null 2>&1 || error "git is not installed."
command -v docker     >/dev/null 2>&1 || error "docker is not installed."
docker compose version >/dev/null 2>&1 || error "docker compose v2 plugin is not installed."

[[ -f "$COMPOSE_FILE" ]] || error "docker-compose.yml not found at $APP_DIR"

# ─── Step 1 — Pull latest code ──────────────────────────────────────────────
info "Pulling latest code from branch '$GIT_BRANCH'..."
cd "$APP_DIR"
git fetch --all
git checkout "$GIT_BRANCH"
git pull origin "$GIT_BRANCH"
success "Code updated."

# ─── Step 2 — Validate .env ──────────────────────────────────────────────────
info "Checking .env file..."
if [[ ! -f "$ENV_FILE" ]]; then
  if [[ -f "$APP_DIR/.env.example" ]]; then
    warn ".env not found — copying from .env.example. Fill in the values before continuing!"
    cp "$APP_DIR/.env.example" "$ENV_FILE"
    echo ""
    echo -e "${YELLOW}▶  Please edit $ENV_FILE and fill in all required values, then re-run this script.${RESET}"
    exit 1
  else
    error ".env file is missing and no .env.example found. Create $ENV_FILE first."
  fi
fi

# Source .env so we can read POSTGRES_PASSWORD, ADMIN_PASSWORD etc.
set -a
# shellcheck disable=SC1090
source "$ENV_FILE"
set +a

ADMIN_FULL_NAME="${ADMIN_FULL_NAME:-Festival Admin}"
ADMIN_ROLL_NO="${ADMIN_ROLL_NO:-ADMIN01}"
ADMIN_BRANCH="${ADMIN_BRANCH:-ADMIN}"
ADMIN_EMAIL="${ADMIN_EMAIL:-admin@faces2026.com}"
ADMIN_PASSWORD="${ADMIN_PASSWORD:-}"

[[ -z "${POSTGRES_PASSWORD:-}" ]] && error "POSTGRES_PASSWORD is not set in .env"
success ".env validated."

# ─── Step 3 — Admin Password Verification ───────────────────────────────────
if [[ -n "${ADMIN_PASSWORD:-}" ]]; then
  info "Using ADMIN_PASSWORD configured in .env for ${ADMIN_EMAIL}."
else
  echo ""
  echo -e "${BOLD}Admin Account Setup${RESET}"
  echo -e "  Email   : ${CYAN}$ADMIN_EMAIL${RESET}"
  echo -e "  Roll No : ${CYAN}$ADMIN_ROLL_NO${RESET}"
  while true; do
    read -rsp "  Set admin password: " INPUT_PASS
    echo ""
    if [[ -z "$INPUT_PASS" ]]; then
      warn "Admin password cannot be empty."
      continue
    fi
    read -rsp "  Confirm password  : " CONFIRM_PASS
    echo ""
    if [[ "$INPUT_PASS" == "$CONFIRM_PASS" ]]; then
      if [[ ${#INPUT_PASS} -lt 8 ]]; then
        warn "Admin password must be at least 8 characters."
      else
        ADMIN_PASSWORD="$INPUT_PASS"
        break
      fi
    else
      warn "Passwords do not match. Try again."
    fi
  done
fi

# ─── Step 4 — Build & Start Containers ───────────────────────────────────────
info "Building and starting Docker containers..."
docker compose -f "$COMPOSE_FILE" pull --ignore-buildable 2>/dev/null || true
docker compose -f "$COMPOSE_FILE" build --no-cache
docker compose -f "$COMPOSE_FILE" up -d --remove-orphans
success "Containers started."

# ─── Step 5 — Wait for Postgres to be healthy ────────────────────────────────
info "Waiting for Postgres to become healthy..."
MAX_WAIT=60
ELAPSED=0
until docker compose -f "$COMPOSE_FILE" exec -T postgres \
      pg_isready -U postgres -d postgres -q 2>/dev/null; do
  sleep 2
  ELAPSED=$((ELAPSED + 2))
  [[ $ELAPSED -ge $MAX_WAIT ]] && error "Postgres did not become healthy within ${MAX_WAIT}s."
  echo -n "."
done
echo ""
success "Postgres is healthy."

# ─── Step 6 — Run database schema migrations ─────────────────────────────────
info "Applying database schema..."
SCHEMA_FILE="$APP_DIR/supabase/schema.sql"
if [[ -f "$SCHEMA_FILE" ]]; then
  docker compose -f "$COMPOSE_FILE" exec -T postgres \
    psql -U postgres -d postgres -f /dev/stdin < "$SCHEMA_FILE"
  success "Schema applied."
else
  warn "supabase/schema.sql not found — skipping schema migration."
fi

# Run any additional migration files in supabase/migrations/
MIGRATIONS_DIR="$APP_DIR/supabase/migrations"
if [[ -d "$MIGRATIONS_DIR" ]]; then
  MIGRATION_FILES=$(find "$MIGRATIONS_DIR" -name "*.sql" | sort)
  if [[ -n "$MIGRATION_FILES" ]]; then
    info "Applying migration files..."
    while IFS= read -r mig; do
      info "  → $(basename "$mig")"
      docker compose -f "$COMPOSE_FILE" exec -T postgres \
        psql -U postgres -d postgres -f /dev/stdin < "$mig"
    done <<< "$MIGRATION_FILES"
    success "All migrations applied."
  fi
fi

# ─── Step 6.5 — Ingest Event Master Data ──────────────────────────────────────
CSV_FILE="$APP_DIR/Copy of ETAMAX_EVENTS_FINAL_LIST - Event Master.csv"
if [[ -f "$CSV_FILE" ]]; then
  info "Generating Event Master SQL from CSV..."
  if command -v python3 >/dev/null 2>&1; then
    python3 "$APP_DIR/scripts/generate_sql.py" > "$APP_DIR/scripts/import.sql"
    info "Injecting Event Master Data into PostgreSQL..."
    docker compose -f "$COMPOSE_FILE" exec -T postgres \
      psql -U postgres -d postgres -f /dev/stdin < "$APP_DIR/scripts/import.sql"
    success "Event Master Data successfully injected."
  elif command -v python >/dev/null 2>&1; then
    python "$APP_DIR/scripts/generate_sql.py" > "$APP_DIR/scripts/import.sql"
    info "Injecting Event Master Data into PostgreSQL..."
    docker compose -f "$COMPOSE_FILE" exec -T postgres \
      psql -U postgres -d postgres -f /dev/stdin < "$APP_DIR/scripts/import.sql"
    success "Event Master Data successfully injected."
  else
    warn "python3/python is not installed — skipping event master generation."
  fi
else
  warn "Event master CSV not found — skipping event master injection."
fi

# ─── Step 7 — Seed / Update Admin User in Postgres ───────────────────────────
if [[ -n "$ADMIN_PASSWORD" ]]; then
  info "Updating admin credentials in Postgres..."
  ADMIN_HASH=$(python3 -c "import sys, hashlib, os; salt=os.urandom(16).hex(); print(salt + ':' + hashlib.scrypt(sys.argv[1].encode('utf-8'), salt=bytes.fromhex(salt), n=16384, r=8, p=1, maxmem=0, dklen=64).hex())" "$ADMIN_PASSWORD" 2>/dev/null || echo "$ADMIN_PASSWORD")

  docker compose -f "$COMPOSE_FILE" exec -T postgres psql -U postgres -d postgres <<SQLEOF
INSERT INTO public.profiles (full_name, roll_no, branch, email, password_hash, role)
VALUES (
  '${ADMIN_FULL_NAME}',
  '${ADMIN_ROLL_NO}',
  '${ADMIN_BRANCH}',
  '${ADMIN_EMAIL}',
  '${ADMIN_HASH}',
  'admin'
)
ON CONFLICT (email)
DO UPDATE SET
  password_hash = EXCLUDED.password_hash,
  role          = 'admin',
  full_name     = EXCLUDED.full_name;
SQLEOF
  success "Admin password updated in Postgres."
fi

# ─── Step 8 — Wait for app to become ready ───────────────────────────────────
info "Waiting for app container to become ready (port 3000)..."
ELAPSED=0
until docker compose -f "$COMPOSE_FILE" exec -T app \
      wget -qO- http://localhost:3000/api/health >/dev/null 2>&1; do
  sleep 3
  ELAPSED=$((ELAPSED + 3))
  [[ $ELAPSED -ge 90 ]] && { warn "App did not respond within 90s — check logs: docker compose logs app"; break; }
  echo -n "."
done
echo ""

# ─── Step 9 — Show summary ───────────────────────────────────────────────────
echo ""
echo -e "${GREEN}${BOLD}======================================================${RESET}"
echo -e "${GREEN}${BOLD}        🎉  FACES 2026 Deployment Complete!          ${RESET}"
echo -e "${GREEN}${BOLD}======================================================${RESET}"
echo ""
echo -e "  ${BOLD}App URL       :${RESET} http://$(hostname -I | awk '{print $1}')"
echo -e "  ${BOLD}Admin Email   :${RESET} ${CYAN}$ADMIN_EMAIL${RESET}"
echo -e "  ${BOLD}Admin Roll No :${RESET} ${CYAN}$ADMIN_ROLL_NO${RESET}"
echo -e "  ${BOLD}Database      :${RESET} ${GREEN}Docker PostgreSQL (Internal Loopback - 100% Offline Primary)${RESET}"
echo -e "  ${BOLD}Cache         :${RESET} ${GREEN}Docker Redis (Internal Bridge)${RESET}"
echo ""
echo -e "  ${BOLD}Useful commands:${RESET}"
echo -e "    docker compose logs -f app        # Live app logs"
echo -e "    docker compose logs -f nginx      # Nginx logs"
echo -e "    docker compose ps                 # Container status"
echo -e "    docker compose down               # Stop everything"
echo ""
