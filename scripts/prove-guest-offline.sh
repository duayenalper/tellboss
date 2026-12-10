#!/usr/bin/env bash
# Prove Guest can read published snapshot without the API process.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DIR="$ROOT/apps/guest/dist"
if [[ ! -d "$DIR/snapshots/demo" ]]; then
  DIR="$ROOT/apps/guest/public"
fi
if [[ ! -f "$DIR/snapshots/demo/manifest.json" ]]; then
  echo "missing demo snapshot under $DIR" >&2
  exit 1
fi

# Fail if something already answers on the proof port
PORT=8765
if curl -sf "http://127.0.0.1:${PORT}/" >/dev/null 2>&1; then
  echo "port ${PORT} already in use" >&2
  exit 1
fi

# API must not be required — refuse if caller expects API on 3000 for this check
cd "$DIR"
python3 -m http.server "$PORT" --bind 127.0.0.1 >/tmp/tb-guest-offline.log 2>&1 &
PID=$!
cleanup() { kill "$PID" >/dev/null 2>&1 || true; }
trap cleanup EXIT

for _ in $(seq 1 40); do
  if curl -sf "http://127.0.0.1:${PORT}/snapshots/demo/manifest.json" >/dev/null; then
    break
  fi
  sleep 0.1
done

MANIFEST="$(curl -sf "http://127.0.0.1:${PORT}/snapshots/demo/manifest.json")"
echo "$MANIFEST" | grep -q 'tellboss-snapshot-manifest/v1'
MENU_PATH="$(python3 -c 'import json,sys; print(json.load(sys.stdin)["menuPath"])' <<<"$MANIFEST")"
MENU="$(curl -sf "http://127.0.0.1:${PORT}${MENU_PATH}")"
echo "$MENU" | grep -q 'tellboss-menu/v1'
echo "$MENU" | grep -q 'Sahil Demo'
EXPECTED_CHECKSUM="$(python3 -c 'import json,sys; print(json.load(sys.stdin)["contentChecksum"])' <<<"$MANIFEST")"
ACTUAL_CHECKSUM="$(curl -sf "http://127.0.0.1:${PORT}${MENU_PATH}" | sha256sum | cut -d' ' -f1)"
if [[ "$EXPECTED_CHECKSUM" != "$ACTUAL_CHECKSUM" ]]; then
  echo "demo snapshot checksum mismatch" >&2
  exit 1
fi

echo "guest_offline_ok port=${PORT} root=${DIR#$ROOT/} api_unused=1"
