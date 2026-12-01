#!/usr/bin/env bash
set -euo pipefail
# Proof-only: destructively scrub an approved request ONLY in an isolated recovery container.
[ "$#" = 3 ] || { echo 'Kullanım: privacy-erase-recovery.sh CONTAINER HOTEL_ID REQUEST_ID'; exit 2; }
target=$1; hotel=$2; req=$3
[[ "$target" =~ ^tellboss-recovery-[a-z0-9-]+$ ]] || exit 2
[[ "$(docker inspect --format '{{.HostConfig.NetworkMode}}' "$target")" = none ]] || exit 2
docker exec -i "$target" psql -X -v ON_ERROR_STOP=1 -U recovery -d recovery -v hotel="$hotel" -v req="$req" <<'SQL'
BEGIN;
-- Requires an approved, durable deletion request in this tenant. External ledger
-- reconciliation must recreate missing approved requests before this step.
SELECT id FROM "PrivacyDeletion" WHERE "hotelId"=:'hotel' AND "requestId"=:'req' FOR UPDATE;
UPDATE "Request" SET note=NULL,"guestMessage"=NULL,"internalNote"=NULL,"waitingReason"=NULL
WHERE "hotelId"=:'hotel' AND id=:'req' AND EXISTS (SELECT 1 FROM "PrivacyDeletion" WHERE "hotelId"=:'hotel' AND "requestId"=:'req');
UPDATE "RequestEvent" SET reason=NULL,"guestMessage"=NULL,"internalNote"=NULL
WHERE "hotelId"=:'hotel' AND "requestId"=:'req' AND EXISTS (SELECT 1 FROM "PrivacyDeletion" WHERE "hotelId"=:'hotel' AND "requestId"=:'req');
UPDATE "RequestTracking" SET "revokedAt"=now() WHERE "hotelId"=:'hotel' AND "requestId"=:'req' AND EXISTS (SELECT 1 FROM "PrivacyDeletion" WHERE "hotelId"=:'hotel' AND "requestId"=:'req');
UPDATE "PrivacyDeletion" SET "completedAt"=now() WHERE "hotelId"=:'hotel' AND "requestId"=:'req';
COMMIT;
SQL
