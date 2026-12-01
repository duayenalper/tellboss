#!/usr/bin/env bash
set -euo pipefail
umask 077
# Only explicitly named deployment sources, never the daily development project.
mode=${1:-}
case "$mode" in
 backup)
  [ "$#" = 4 ] || { echo 'backup ENV_FILE PROJECT OUT_DIRECTORY'; exit 2; }
  envfile=$2; project=$3; out=$4
  [[ "$project" =~ ^tellboss-(staging|pilot)(-[a-z0-9-]+)?$ ]] || exit 2
  [[ "$out" = /* && "$out" != "$PWD"* ]] || { echo 'Yedek dizini repo dışında mutlak yol olmalı'; exit 2; }
  mkdir -p "$out"
  dc=(docker compose -f compose.deploy.yaml --env-file "$envfile" -p "$project")
  stamp=$(date -u +%Y%m%dT%H%M%SZ)
  file="$out/$project-$stamp.dump"
  echo "Kaynak: $project; hedef: $file"
  # Record conservative start time; a dump is a transaction-consistent snapshot.
  (set -o noclobber; "${dc[@]}" exec -T postgres sh -c 'exec pg_dump -Fc --no-owner --no-acl -U "$POSTGRES_USER" -d "$POSTGRES_DB"' > "$file.partial")
  mv "$file.partial" "$file"
  sha256sum "$file" > "$file.sha256"
  printf 'source=%s\nstarted_at=%s\ncompleted_at=%s\n' "$project" "$stamp" "$(date -u +%Y%m%dT%H%M%SZ)" > "$file.meta"
  ;;
 restore)
  [ "$#" = 3 ] || { echo 'restore DUMP RECOVERY_CONTAINER'; exit 2; }
  file=$2; target=$3
  [[ "$target" =~ ^tellboss-recovery-[a-z0-9-]+$ ]] || exit 2
  [[ -f "$file.meta" && -f "$file.sha256" ]] || exit 2
  sha256sum -c "$file.sha256"
  grep -Eq '^source=tellboss-(staging|pilot)(-[a-z0-9-]+)?$' "$file.meta"
  # New container and volume only. No host port, no application processes.
  if docker container inspect "$target" >/dev/null 2>&1 || docker volume inspect "$target-data" >/dev/null 2>&1; then echo 'Hedef boş/yeni değil'; exit 2; fi
  echo "Kaynak: $(grep '^source=' "$file.meta"); izole hedef: $target"
  docker volume create "$target-data" >/dev/null
  password=$(openssl rand -hex 24)
  docker run -d --name "$target" --network none -e POSTGRES_USER=recovery -e POSTGRES_DB=recovery -e POSTGRES_PASSWORD="$password" -v "$target-data:/var/lib/postgresql/data" postgres:17 >/dev/null
  unset password
  for i in $(seq 1 60); do if docker exec "$target" pg_isready -h 127.0.0.1 -U recovery -d recovery >/dev/null 2>&1; then break; fi; sleep 1; done
  docker exec -i "$target" pg_restore --exit-on-error --single-transaction --no-owner --no-acl -U recovery -d recovery < "$file"
  # Disable credentials and pending deliveries before any app is attached. Historical events remain.
  docker exec -i "$target" psql -v ON_ERROR_STOP=1 -U recovery -d recovery <<'SQL'
BEGIN;
UPDATE "StaffSession" SET "revokedAt"=now() WHERE "revokedAt" IS NULL;
UPDATE "StaffInvitation" SET "expiresAt"=now() WHERE "acceptedAt" IS NULL;
UPDATE "RequestTracking" SET "revokedAt"=now() WHERE "revokedAt" IS NULL;
UPDATE "RoomQr" SET "revokedAt"=now() WHERE "revokedAt" IS NULL;
UPDATE "NotificationJob" SET state='CANCELLED',"lastError"='RECOVERY_REVIEW' WHERE state='PENDING';
INSERT INTO "NotificationJob" (id,"hotelId","requestId","sourceEventId","dedupeKey",kind,state,"lastError")
SELECT 'recovery-'||e.id,e."hotelId",e."requestId",e.id,'event:'||e.id,e.type::text::"NotificationKind",'CANCELLED','RECOVERY_REVIEW'
FROM "RequestEvent" e WHERE e.type IN ('OPENED','ROUTED','REASSIGNED','DISPUTED') ON CONFLICT DO NOTHING;
INSERT INTO "RecoveryFence" (id,"restoredAt") VALUES (1,now()) ON CONFLICT (id) DO UPDATE SET "restoredAt"=excluded."restoredAt";
DO $$ BEGIN IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='RecoveryFence' AND column_name='accessReconciledAt') THEN UPDATE "RecoveryFence" SET "accessReconciledAt"=NULL WHERE id=1; END IF; END $$;
DELETE FROM "WorkerHeartbeat";
COMMIT;
SQL
  echo 'Kurtarma karantinada: silme kayıtlarını uzlaştırmadan erişim açmayın.'
  ;;
 *) echo 'backup | restore'; exit 2;;
esac
