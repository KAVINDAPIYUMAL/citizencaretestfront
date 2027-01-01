#!/usr/bin/env bash
# Local development launcher: Git Bash on Windows, or Bash on macOS/Linux.
set -Eeuo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
ROOT="$PWD"
API_DIR="${BACKEND_DIR:-$ROOT/../../citizen_care_test_backend/citizencaretestbackend/CitizenCare.API}"
API_PID=''
DATABASE_STARTED=false
FRONTEND_STARTED=false

compose() { docker compose --env-file "$ROOT/.local/run.env" -f "$ROOT/compose.run.yaml" "$@"; }
fail() { printf '\nError: %s\n' "$*" >&2; exit 1; }
cleanup() {
  local status=$?
  trap - EXIT INT TERM
  if [[ -n "$API_PID" ]]; then
    kill "$API_PID" 2>/dev/null || true
    wait "$API_PID" 2>/dev/null || true
  fi
  if [[ "$DATABASE_STARTED" == true ]]; then
    printf '\nStopping the local database (data is preserved)...\n'
    compose stop database || status=1
  fi
  if (( status != 0 && status != 130 && status != 143 )) && [[ "$FRONTEND_STARTED" == false ]]; then
    printf '\nStartup failed. Check the error above and .local/api.log (if present).\n' >&2
  fi
  exit "$status"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

printf '\n[1/5] Checking prerequisites...\n'
for tool in node npm dotnet docker curl; do
  command -v "$tool" >/dev/null 2>&1 || fail "Install $tool and ensure it is on PATH."
done
node -e 'const [major, minor] = process.versions.node.split(".").map(Number); if (!(major === 20 && minor >= 19 || major === 22 && minor >= 12 || major > 22)) { console.error("Node.js 20.19+, 22.12+, or a newer supported release is required by Vite."); process.exit(1); }'
dotnet --list-sdks | node -e 'let s=""; process.stdin.on("data", d => s+=d).on("end", () => { if (!/^8\./m.test(s)) { console.error("Install the .NET 8 SDK."); process.exitCode=1; } });'
dotnet --list-runtimes | node -e 'let s=""; process.stdin.on("data", d => s+=d).on("end", () => { for (const name of ["Microsoft.NETCore.App", "Microsoft.AspNetCore.App"]) if (!s.includes(name+" 8.")) { console.error("Missing .NET 8 runtime: "+name); process.exitCode=1; } });'
npm --version
curl --version >/dev/null
docker compose version
docker info >/dev/null 2>&1 || fail 'Start Docker Desktop (or the Docker daemon), then try again.'
[[ "$(docker info --format '{{.OSType}}')" == linux ]] || fail 'Switch Docker to Linux containers.'
[[ -f "$API_DIR/CitizenCare.API.csproj" && -f frontend/package-lock.json ]] || fail 'Required project or lockfile is missing. Run this script from a complete checkout.'
node --input-type=module - <<'NODE'
import net from 'node:net';
for (const port of [5062, 5173]) {
  for (const host of ['127.0.0.1', '::1']) {
    await new Promise((resolve, reject) => {
      const server = net.createServer();
      server.once('error', error => {
        if (host === '::1' && ['EAFNOSUPPORT', 'EADDRNOTAVAIL'].includes(error.code)) resolve();
        else reject(new Error(`Port ${port} on ${host} is unavailable. Stop the app using it, then retry.`, { cause: error }));
      });
      server.listen({ port, host, exclusive: true }, () => server.close(resolve));
    });
  }
}
NODE

mkdir -p .local
if [[ ! -f .local/run.env ]]; then
  (umask 077; node --input-type=module - <<'NODE' > .local/run.env
import { randomBytes } from 'node:crypto';
console.log(`POSTGRES_PASSWORD=${randomBytes(32).toString('hex')}`);
console.log(`JWT_KEY=${randomBytes(32).toString('hex')}`);
NODE
  )
fi
# Read only the two generated settings; never execute the file as shell code.
POSTGRES_PASSWORD=''
JWT_KEY=''
while IFS='=' read -r name value || [[ -n "$name" ]]; do
  value="${value%$'\r'}"
  case "$name" in
    POSTGRES_PASSWORD|JWT_KEY) printf -v "$name" '%s' "$value" ;;
  esac
done < .local/run.env
[[ "$POSTGRES_PASSWORD" =~ ^[a-f0-9]{64}$ && "$JWT_KEY" =~ ^[a-f0-9]{64}$ ]] || fail 'Invalid .local/run.env: expected generated 64-character hexadecimal settings.'
compose config --quiet

printf '\n[2/5] Restoring and building the backend, then frontend...\n'
dotnet restore "$API_DIR/CitizenCare.API.csproj"
dotnet build "$API_DIR/CitizenCare.API.csproj" --configuration Release --no-restore
export VITE_API_URL='http://localhost:5062/api'
(cd frontend && npm ci && npm run build)

printf '\n[3/5] Starting PostgreSQL 18 on localhost:55433...\n'
DATABASE_STARTED=true
compose up -d --wait --wait-timeout 90 database

printf '\n[4/5] Starting the backend and waiting for database/API readiness...\n'
(
  cd "$API_DIR"
  export ASPNETCORE_ENVIRONMENT=Development
  export ConnectionStrings__DefaultConnection="Host=127.0.0.1;Port=55433;Database=CitizenCareDb;Username=citizen_care;Password=$POSTGRES_PASSWORD"
  export Jwt__Key="$JWT_KEY"
  exec dotnet bin/Release/net8.0/CitizenCare.API.dll --urls http://localhost:5062
) > .local/api.log 2>&1 &
API_PID=$!
ready=false
for ((attempt=1; attempt<=60; attempt++)); do
  if ! kill -0 "$API_PID" 2>/dev/null; then
    cat .local/api.log >&2
    fail 'The backend exited before it was ready.'
  fi
  if curl --fail --silent --max-time 2 http://localhost:5062/api/health >/dev/null; then
    ready=true
    break
  fi
  sleep 2
done
if [[ "$ready" != true ]]; then
  cat .local/api.log >&2
  fail 'The backend did not become ready. Check migrations and database connectivity.'
fi

printf '\n[5/5] Starting the frontend...\n'
printf 'App:     http://localhost:5173\n'
printf 'Swagger: http://localhost:5062/swagger\n'
printf 'Backend logs: .local/api.log\n'
printf 'Press Ctrl+C to stop the frontend, backend, and database. Database data is preserved.\n\n'
cd frontend
FRONTEND_STARTED=true
npm run dev -- --host localhost --port 5173 --strictPort
