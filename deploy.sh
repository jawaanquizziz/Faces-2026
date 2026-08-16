#!/usr/bin/env bash
# ===========================================================================
#  FACES 2026 â€” Production Deploy Script
#  Run this on your VPS:  bash deploy.sh
#  Prerequisites: git, docker, docker compose v2
# ===========================================================================

set -euo pipefail

# â”€â”€â”€ Colours â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'
CYAN='\033[0;36m'; BOLD='\033[1m'; RESET='\033[0m'

info()    { echo -e "${CYAN}[INFO]${RESET}  $*"; }
success() { echo -e "${GREEN}[OK]${RESET}    $*"; }
warn()    { echo -e "${YELLOW}[WARN]${RESET}  $*"; }
error()   { echo -e "${RED}[ERROR]${RESET} $*" >&2; exit 1; }

# â”€â”€â”€ Config â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
APP_DIR="${APP_DIR:-$(pwd)}"          # override with: APP_DIR=/opt/faces2026 bash deploy.sh
GIT_BRANCH="${GIT_BRANCH:-main}"
COMPOSE_FILE="$APP_DIR/docker-compose.yml"
ENV_FILE="$APP_DIR/.env"

# Admin user defaults (override via env or prompted below)
ADMIN_FULL_NAME="${ADMIN_FULL_NAME:-Festival Admin}"
ADMIN_ROLL_NO="${ADMIN_ROLL_NO:-ADMIN01}"
ADMIN_BRANCH="${ADMIN_BRANCH:-ADMIN}"
ADMIN_EMAIL="${ADMIN_EMAIL:-admin@faces2026.com}"
ADMIN_PASSWORD="${ADMIN_PASSWORD:-}"   # will prompt if empty

# â”€â”€â”€ Step 0 â€” Sanity checks â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
echo -e "\n${BOLD}â•”â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•—${RESET}"
echo -e "${BOLD}â•‘      FACES 2026 â€” Production Deploy          â•‘${RESET}"
echo -e "${BOLD}â•šâ•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•${RESET}\n"

command -v git        >/dev/null 2>&1 || error "git is not installed."
command -v docker     >/dev/null 2>&1 || error "docker is not installed."
docker compose version >/dev/null 2>&1 || error "docker compose v2 plugin is not installed."

[[ -f "$COMPOSE_FILE" ]] || error "docker-compose.yml not found at $APP_DIR"

# â”€â”€â”€ Step 1 â€” Pull latest code â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
info "Pulling latest code from branch '$GIT_BRANCH'..."
cd "$APP_DIR"
git fetch --all
git checkout "$GIT_BRANCH"
git pull origin "$GIT_BRANCH"
success "Code updated."

# â”€â”€â”€ Step 2 â€” Validate .env â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
info "Checking .env file..."
if [[ ! -f "$ENV_FILE" ]]; then
  if [[ -f "$APP_DIR/.env.example" ]]; then
    warn ".env not found â€” copying from .env.example. Fill in the values before continuing!"
    cp "$APP_DIR/.env.example" "$ENV_FILE"
    echo ""
    echo -e "${YELLOW}â–¶  Please edit $ENV_FILE and fill in all required values, then re-run this script.${RESET}"
    exit 1
  else
    error ".env file is missing and no .env.example found. Create $ENV_FILE first."
  fi
fi

# Source .env so we can read POSTGRES_PASSWORD etc.
set -a
# shellcheck disable=SC1090
source "$ENV_FILE"
set +a

[[ -z "${POSTGRES_PASSWORD:-}" ]]          && error "POSTGRES_PASSWORD is not set in .env"
[[ -z "${NEXT_PUBLIC_SUPABASE_URL:-}" ]]   && warn  "NEXT_PUBLIC_SUPABASE_URL is not set â€” Supabase integration will be disabled."
success ".env validated."

# â”€â”€â”€ Step 3 â€” Admin password prompt â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
if [[ -t 0 ]] || [[ -z "$ADMIN_PASSWORD" ]]; then
  echo ""
  echo -e "${BOLD}Admin Account Setup${RESET}"
  echo -e "  Email   : ${CYAN}$ADMIN_EMAIL${RESET}"
  echo -e "  Roll No : ${CYAN}$ADMIN_ROLL_NO${RESET}"
  while true; do
    read -rsp "  Set / update admin password (press Enter to keep current): " INPUT_PASS
    echo ""
    if [[ -z "$INPUT_PASS" ]]; then
      if [[ -z "$ADMIN_PASSWORD" ]]; then
        warn "Admin password cannot be empty for initial deployment."
        continue
      else
        info "Keeping current admin password in database."
        break
      fi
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

# â”€â”€â”€ Step 4 â€” Build & start containers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
info "Building and starting Docker containers..."
docker compose -f "$COMPOSE_FILE" pull --ignore-buildable 2>/dev/null || true
docker compose -f "$COMPOSE_FILE" build --no-cache
docker compose -f "$COMPOSE_FILE" up -d --remove-orphans
success "Containers started."

# â”€â”€â”€ Step 5 â€” Wait for Postgres to be healthy â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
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

# â”€â”€â”€ Step 6 â€” Run database schema migrations â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
info "Applying database schema..."
SCHEMA_FILE="$APP_DIR/supabase/schema.sql"
if [[ -f "$SCHEMA_FILE" ]]; then
  docker compose -f "$COMPOSE_FILE" exec -T postgres \
    psql -U postgres -d postgres -f /dev/stdin < "$SCHEMA_FILE"
  success "Schema applied."
else
  warn "supabase/schema.sql not found â€” skipping schema migration."
fi

# Run any additional migration files in supabase/migrations/
MIGRATIONS_DIR="$APP_DIR/supabase/migrations"
if [[ -d "$MIGRATIONS_DIR" ]]; then
  MIGRATION_FILES=$(find "$MIGRATIONS_DIR" -name "*.sql" | sort)
  if [[ -n "$MIGRATION_FILES" ]]; then
    info "Applying migration files..."
    while IFS= read -r mig; do
      info "  â†’ $(basename "$mig")"
      docker compose -f "$COMPOSE_FILE" exec -T postgres \
        psql -U postgres -d postgres -f /dev/stdin < "$mig"
    done <<< "$MIGRATION_FILES"
    success "All migrations applied."
  fi
fi

# â”€â”€â”€ Step 7 â€” Seed / update admin user in Postgres â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
if [[ -n "$ADMIN_PASSWORD" ]]; then
  info "Updating admin credentials in Postgres..."
  ADMIN_HASH=$(python3 -c "import sys, hashlib, os; salt=os.urandom(16).hex(); print(salt + ':' + hashlib.scrypt(sys.argv[1].encode('utf-8'), salt=bytes.fromhex(salt), n=16384, r=8, p=1, maxmem=0, dklen=64).hex())" "$ADMIN_PASSWORD")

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

# â”€â”€â”€ Step 8 â€” Wait for app to become ready â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
info "Waiting for app container to become ready (port 3000)..."
ELAPSED=0
until docker compose -f "$COMPOSE_FILE" exec -T app \
      wget -qO- http://localhost:3000/api/health >/dev/null 2>&1; do
  sleep 3
  ELAPSED=$((ELAPSED + 3))
  [[ $ELAPSED -ge 90 ]] && { warn "App did not respond within 90s â€” check logs: docker compose logs app"; break; }
  echo -n "."
done
echo ""

# â”€â”€â”€ Step 9 â€” Show summary â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
echo ""
echo -e "${GREEN}${BOLD}â•”â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•—${RESET}"
echo -e "${GREEN}${BOLD}â•‘        ðŸŽ‰  Deployment Complete!                  â•‘${RESET}"
echo -e "${GREEN}${BOLD}â•šâ•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•${RESET}"
echo ""
echo -e "  ${BOLD}App URL       :${RESET} http://$(hostname -I | awk '{print $1}')"
echo -e "  ${BOLD}Admin Email   :${RESET} ${CYAN}$ADMIN_EMAIL${RESET}"
echo -e "  ${BOLD}Admin Roll No :${RESET} ${CYAN}$ADMIN_ROLL_NO${RESET}"
echo -e "  ${BOLD}Database      :${RESET} ${GREEN}Docker PostgreSQL (Internal Loopback - 100% Offline Primary)${RESET}"
echo -e "  ${BOLD}Cache         :${RESET} ${GREEN}Docker Redis (Internal Bridge)${RESET}"
echo ""
echo -e "  ${BOLD}Cloud Backup Setup (3:00 AM Cron):${RESET}"
echo -e "    Add this to your VPS crontab (crontab -e):"
echo -e "    ${CYAN}0 3 * * * cd $APP_DIR && docker compose exec -T app npx tsx scripts/cloud-backup-cron.ts >> /var/log/faces-backup.log 2>&1${RESET}"
echo ""
echo -e "  ${BOLD}Useful commands:${RESET}"
echo -e "    docker compose logs -f app        # Live app logs"
echo -e "    docker compose logs -f nginx      # Nginx logs"
echo -e "    docker compose ps                 # Container status"
echo -e "    docker compose down               # Stop everything"
echo ""
echo -e "${YELLOW}  âš   Remember to set up SSL certificates in nginx/certs/ if not already done.${RESET}"
echo ""
