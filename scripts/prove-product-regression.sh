#!/usr/bin/env bash
# Local, synthetic product acceptance. Never point this at a production database.
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ "${1:-}" != "--local-demo" ]]; then
  echo "Usage: load local DATABASE_URL, then bash scripts/prove-product-regression.sh --local-demo" >&2
  exit 2
fi
node -e '
  const url = new URL(process.env.DATABASE_URL || "");
  if (!["localhost","127.0.0.1","[::1]"].includes(url.hostname) ||
      !["postgres:","postgresql:"].includes(url.protocol) ||
      process.env.NODE_ENV === "production") {
    console.error("A local development PostgreSQL connection is required.");
    process.exit(2);
  }'
pnpm --filter @tellboss/domain test
pnpm --filter @tellboss/menu-core test
pnpm --filter @tellboss/api prisma:generate
pnpm --filter @tellboss/api exec prisma migrate status
pnpm --filter @tellboss/api typecheck
pnpm --filter @tellboss/api test
pnpm --filter @tellboss/guest typecheck
pnpm --filter @tellboss/operator typecheck
pnpm --filter @tellboss/guest build
pnpm --filter @tellboss/operator build
pnpm --filter web build
bash scripts/prove-guest-offline.sh

# Isolated fixtures prevent changes to existing pilots. They are retained for
# inspection; no existing DB data or volumes are removed.
run_id="$(date +%s)-$(node -e 'process.stdout.write(require("crypto").randomBytes(3).toString("hex"))')"
for entry in "PILOT:pilot-cafe" "PILOT_HOTEL:pilot-hotel" "PILOT_PREMIUM_CAFE:pilot-cafe-premium" "PILOT_PREMIUM_HOTEL:pilot-hotel-premium"; do
  prefix="${entry%%:*}"
  scenario="${entry#*:}"
  slug="g08-$scenario-$run_id"
  # Override any existing pilot credentials and names without emitting them.
  export "${prefix}_SLUG=$slug" "${prefix}_OWNER_EMAIL=$slug@example.invalid"
  export "${prefix}_OWNER_PASSWORD=$(node -e 'process.stdout.write(require("crypto").randomBytes(24).toString("hex"))')"
  export "${prefix}_ORG_NAME=G08 synthetic $scenario" "${prefix}_VENUE_NAME=G08 synthetic $scenario"
  pnpm --filter @tellboss/api "seed:$scenario" >/dev/null
  pnpm --filter @tellboss/api "smoke:$scenario"
  unset "${prefix}_OWNER_PASSWORD"
done
pnpm --filter @tellboss/api smoke:billing-sync

# Health is checked against the independently running local development API.
base="http://127.0.0.1:${API_PORT:-3000}"
curl --fail --silent --show-error --max-time 10 "$base/health/live"
echo
curl --fail --silent --show-error --max-time 10 "$base/health/ready" | node -e '
  let body=""; process.stdin.on("data", c => body+=c);
  process.stdin.on("end", () => {const data=JSON.parse(body); if(data.ok!==true || data.db!==true)process.exit(1); console.log("API and PostgreSQL ready")})'
echo "product_regression_ok"
