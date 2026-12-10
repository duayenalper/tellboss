#!/usr/bin/env bash
# Local-only, isolated DB + snapshot backup/restore rehearsal. No production deployment.
# Retains newly created synthetic databases and artifacts; never resets existing data.
set -euo pipefail
cd "$(dirname "$0")/.."
umask 077
if [[ "${1:-}" != "--local-demo" || -z "${2:-}" ]]; then
  echo "Usage: source local .env, then bash scripts/mobile-staging-rehearsal.sh --local-demo /absolute/artifact-parent" >&2
  exit 2
fi
node -e '
 const u = new URL(process.env.DATABASE_URL || "");
 if (!["postgresql:", "postgres:"].includes(u.protocol) ||
     !["127.0.0.1", "localhost", "[::1]"].includes(u.hostname) ||
     (u.port && u.port !== "5432") || u.username !== "tellboss" ||
     u.pathname !== "/tellboss" || process.env.NODE_ENV === "production") {
   console.error("Local compose development DB required"); process.exit(2);
 }'
mkdir -p "$2"
out=$(mktemp -d "$(cd "$2" && pwd)/m01c.XXXXXX")
echo "artifacts=$out"
tag="$(date +%s)_$(node -e 'process.stdout.write(require("crypto").randomBytes(4).toString("hex"))')"
stage="tb_stage_${tag}"
restore="tb_restore_${tag}"
base_url="$DATABASE_URL"
db_url() {
  BASE_DB_URL="$base_url" DB_NAME="$1" node -e 'const u=new URL(process.env.BASE_DB_URL);u.pathname="/"+process.env.DB_NAME;process.stdout.write(u.toString())'
}
export MAIL_TRANSPORT=console
# Production-mode configuration exercise, not a live HTTPS deployment.
export NODE_ENV=production
export CORS_ORIGINS=https://guest.staging.example.invalid,https://operator.staging.example.invalid
export PILOT_SLUG="m01c-${tag//_/-}" PILOT_VENUE_NAME="M01-C synthetic rehearsal"
export PILOT_OWNER_EMAIL="$PILOT_SLUG@example.invalid"
export PILOT_OWNER_PASSWORD="$(node -e 'process.stdout.write(require("crypto").randomBytes(24).toString("hex"))')"
export DATABASE_URL="$(db_url "$stage")"
export TELLBOSS_SNAPSHOT_ROOT="$out/stage-snapshots"
mkdir -p "$TELLBOSS_SNAPSHOT_ROOT"
docker compose exec -T postgres createdb -U tellboss "$stage"
echo "created_isolated_db=$stage"
pnpm --filter @tellboss/api exec prisma migrate deploy >"$out/migrate-stage.log" 2>&1
pnpm --filter @tellboss/api seed:pilot-cafe >"$out/seed.local.log" 2>&1
pnpm --filter @tellboss/api smoke:pilot-cafe >"$out/smoke-stage.log" 2>&1
# Only the freshly created synthetic database and snapshot directory are backed up.
docker compose exec -T postgres pg_dump -U tellboss -Fc "$stage" >"$out/stage.dump"
tar -C "$TELLBOSS_SNAPSHOT_ROOT" -cf "$out/snapshots.tar" .
docker compose exec -T postgres createdb -U tellboss "$restore"
echo "created_restore_db=$restore"
docker compose exec -T postgres pg_restore -U tellboss --no-owner --no-privileges --exit-on-error -d "$restore" <"$out/stage.dump"
export DATABASE_URL="$(db_url "$restore")"
export TELLBOSS_SNAPSHOT_ROOT="$out/restored-snapshots"
mkdir -p "$TELLBOSS_SNAPSHOT_ROOT"
tar -C "$TELLBOSS_SNAPSHOT_ROOT" -xf "$out/snapshots.tar"
pnpm --filter @tellboss/api exec prisma migrate deploy >"$out/migrate-restore.log" 2>&1
# Validate restored manifest and immutable menu checksum separately from API.
python3 - "$out" "$PILOT_SLUG" <<'PY'
import hashlib,json,pathlib,sys
p=pathlib.Path(sys.argv[1]);slug=sys.argv[2]
a=p/'stage-snapshots';b=p/'restored-snapshots'
m=json.loads((b/slug/'manifest.json').read_text())
assert json.loads((a/slug/'manifest.json').read_text())==m
path=m['menuPath'];assert path.startswith('/snapshots/')
rel=path.removeprefix('/snapshots/')
raw=(b/rel).read_bytes();assert raw==(a/rel).read_bytes()
assert hashlib.sha256(raw).hexdigest()==m['contentChecksum']
assert json.loads(raw)['schema']=='tellboss-menu/v1'
print('snapshot_restore_checksum_ok')
PY
# Confirm the original order survives DB restore before performing another smoke.
stage_count=$(docker compose exec -T postgres psql -U tellboss -d "$stage" -Atc 'SELECT count(*) FROM "VenueOrder";')
restore_count=$(docker compose exec -T postgres psql -U tellboss -d "$restore" -Atc 'SELECT count(*) FROM "VenueOrder";')
[[ "$stage_count" == "$restore_count" && "$restore_count" -gt 0 ]]
stage_orders=$(docker compose exec -T postgres psql -U tellboss -d "$stage" -Atc 'SELECT id, status, version, "publicOrderCode" FROM "VenueOrder" ORDER BY id;')
restore_orders=$(docker compose exec -T postgres psql -U tellboss -d "$restore" -Atc 'SELECT id, status, version, "publicOrderCode" FROM "VenueOrder" ORDER BY id;')
[[ "$stage_orders" == "$restore_orders" ]]
echo "restored_order_count=$restore_count"
pnpm --filter @tellboss/api smoke:pilot-cafe >"$out/smoke-restore.log" 2>&1
# Start a temporary API on an unused local rehearsal port, no changes to existing services.
export API_PORT=3301
if curl -s --max-time 2 "http://127.0.0.1:$API_PORT/health/live" >/dev/null; then
  echo "Rehearsal port occupied; stop here" >&2; exit 1
fi
setsid pnpm --filter @tellboss/api start >"$out/api.local.log" 2>&1 &
pid=$!
trap 'kill -- -"$pid" 2>/dev/null || true' EXIT
for n in $(seq 1 60); do
  if curl -fsS --max-time 2 "http://127.0.0.1:$API_PORT/health/ready" >"$out/health.json" 2>/dev/null; then break; fi
  sleep 0.5
done
python3 - "$out/health.json" <<'PY'
import json,sys
d=json.load(open(sys.argv[1]));assert d['ok'] and d['db'];print('restored_api_ready')
PY
echo "mobile_staging_local_rehearsal_ok"
