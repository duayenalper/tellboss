#!/usr/bin/env bash
# Local-only mobile baseline; never targets staging/production or writes secrets.
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ "${1:-}" != "--local-demo" ]]; then
  echo "Usage: load local environment, then bash scripts/mobile-local-preflight.sh --local-demo" >&2
  exit 2
fi
node -e '
const url = new URL(process.env.DATABASE_URL || "");
if (!["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) ||
    !["postgres:", "postgresql:"].includes(url.protocol) ||
    process.env.NODE_ENV === "production") process.exit(2);
'
for entry in 5173 5174 5175; do
  curl --fail --silent --show-error --max-time 10 "http://127.0.0.1:$entry/" >/dev/null
  echo "frontend_$entry=ok"
done
for path in health/live health/ready; do
  curl --fail --silent --show-error --max-time 10 "http://127.0.0.1:${API_PORT:-3000}/$path" >/dev/null
  echo "$path=ok"
done
# Existing isolated regression seeds; preserves data/volumes.
bash scripts/prove-product-regression.sh --local-demo
echo "mobile_local_preflight_ok"
