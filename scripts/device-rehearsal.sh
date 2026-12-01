#!/usr/bin/env bash
# Personal, synthetic device rehearsal. Never run against the daily or pilot DB.
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
root=$PWD
state=${TELLBOSS_DEVICE_STATE_DIR:-"${HOME}/.local/state/tellboss-device"}
project=tellboss-staging-device
usage() {
  echo 'Usage: scripts/device-rehearsal.sh start HTTPS_ORIGIN | status | stop-db'
  echo 'Optional TELLBOSS_DEVICE_STATE_DIR: private absolute path outside repo.'
  echo 'Web :3000, API loopback :3001, isolated DB loopback :55439. Ctrl-C stops only app processes.'
}
case "${1:-}" in
  -h|--help|help|'') usage; exit 0;;
  start|status|stop-db) ;;
  *) usage; exit 2;;
esac
mode=$1
[[ "$state" = /* ]] || { echo 'State directory must be absolute.' >&2; exit 2; }
state=$(realpath -m "$state")
[[ "$state" != "$root" && "$state" != "$root/"* ]] || { echo 'State directory must be outside the repository.' >&2; exit 2; }
mkdir -p "$state"; chmod 700 "$state"
envfile="$state/staging.env"
portsfile="$state/ports.yaml"
if [[ "$mode" == start ]]; then
  [[ "$#" == 2 ]] || { usage; exit 2; }
  origin=$(node -e 'const u=new URL(process.argv[1]);if(u.protocol!=="https:"||u.username||u.password||u.pathname!=="/"||u.search||u.hash||["localhost","127.0.0.1","[::1]"].includes(u.hostname))process.exit(2);console.log(u.origin+"/")' "$2") || { echo 'Reachable HTTPS root required.' >&2; exit 2; }
  # Do not pair a new encryption key or password with an existing card volume.
  if [[ ! -f "$envfile" ]]; then
    if docker volume inspect "${project}_postgres-data" >/dev/null 2>&1; then echo 'Device volume already exists; use its original private state directory.' >&2; exit 2; fi
    pw=$(openssl rand -hex 24)
    cat >"$envfile" <<ENV
APP_ENV=staging
RELEASE_SHA=$(git rev-parse HEAD)
POSTGRES_DB=tellboss_device
POSTGRES_USER=device
POSTGRES_PASSWORD=$pw
DATABASE_URL=postgresql://device:$pw@postgres:5432/tellboss_device
ROOM_QR_ENCRYPTION_KEY=$(openssl rand -hex 32)
GUEST_WEB_ORIGIN=$origin
WEB_PORT=3000
OPS_ALERT_OWNER=synthetic-device-only
OPS_ALERT_TARGET=stdout
STAFF_BOOTSTRAP_PASSWORD=$(openssl rand -hex 24)
ENV
    unset pw
  fi
fi
[[ -f "$envfile" ]] || { echo 'No private device configuration exists; run start first.' >&2; exit 2; }
# Private, locally generated configuration only. Recompute the DB address below.
set -a; source "$envfile"; set +a
[[ "$POSTGRES_DB" == tellboss_device && "$POSTGRES_USER" == device && "$POSTGRES_PASSWORD" =~ ^[a-f0-9]{48}$ && "$ROOM_QR_ENCRYPTION_KEY" =~ ^[a-f0-9]{64}$ ]] || { echo 'Invalid synthetic device configuration.' >&2; exit 2; }
cat >"$portsfile" <<'YAML'
services:
  postgres:
    ports: ["127.0.0.1:55439:5432"]
YAML
dc() { docker compose -f compose.deploy.yaml -f "$portsfile" --env-file "$envfile" -p "$project" "$@"; }
if [[ "$mode" == status ]]; then
  dc ps postgres
  curl -fsS --max-time 3 http://127.0.0.1:3001/ready; echo
  curl -fsS --max-time 3 http://127.0.0.1:3000/version; echo
  exit
fi
if [[ "$mode" == stop-db ]]; then
  dc stop postgres
  exit
fi
[[ "$GUEST_WEB_ORIGIN" == "$origin" ]] || { echo 'Stop the old app first, then edit only GUEST_WEB_ORIGIN in the private state file; retain the QR encryption key.' >&2; exit 2; }
# Check app listeners before building or modifying the synthetic database.
node -e 'const net=require("node:net");Promise.all([3000,3001].map(port=>new Promise((resolve,reject)=>{const s=net.createServer();s.once("error",reject);s.listen(port,"0.0.0.0",()=>s.close(resolve));}))).catch(()=>{console.error("Web/API port already in use; keep the working preview or stop it explicitly.");process.exit(1)})'
export DATABASE_URL="postgresql://device:$POSTGRES_PASSWORD@127.0.0.1:55439/tellboss_device"
export RELEASE_SHA="$(git rev-parse HEAD)" APP_ENV=staging NODE_ENV=production LOCAL_DEMO_ENABLED=false
export API_HOST=127.0.0.1 API_PORT=3001 API_URL=http://127.0.0.1:3001 OPS_API_URL=http://127.0.0.1:3001
dc up -d --wait postgres
# Only this dedicated localhost DB receives fixtures; never seed deployed staging/pilot.
pnpm db:generate
pnpm db:migrate
APP_ENV=development NODE_ENV=development LOCAL_DEMO_ENABLED=true pnpm db:seed
APP_ENV=development NODE_ENV=development LOCAL_DEMO_ENABLED=true pnpm staff:bootstrap
unset STAFF_BOOTSTRAP_PASSWORD
# Build production artifacts with dev dependencies already installed.
pnpm build
api= web=
cleanup() { [[ -z "$api" ]] || kill "$api" 2>/dev/null || true; [[ -z "$web" ]] || kill "$web" 2>/dev/null || true; }
trap cleanup EXIT
trap 'exit 130' INT TERM
(cd apps/api && exec node dist/main.js) >"$state/api.log" 2>&1 & api=$!
(cd apps/web && exec ./node_modules/.bin/next start --hostname 0.0.0.0 --port 3000) >"$state/web.log" 2>&1 & web=$!
for _ in $(seq 1 60); do
  if curl -fsS --max-time 2 http://127.0.0.1:3001/ready >/dev/null 2>&1 && curl -fsS --max-time 2 http://127.0.0.1:3000/version >/dev/null 2>&1; then
    echo "Synthetic device rehearsal ready: $origin"
    echo "Admin: local-admin@example.invalid; password stored privately in $envfile"
    echo 'Select Sentetik Otel A → operations → room 304 → create only if absent → Yeniden yazdır.'
    wait -n "$api" "$web"; exit
  fi
  kill -0 "$api" "$web" 2>/dev/null || break
  sleep 1
done
echo "Startup failed; inspect private logs in $state." >&2
exit 1
