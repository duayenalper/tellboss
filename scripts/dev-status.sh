#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
echo "=== TellBoss dev status ==="
echo "Branch: $(cd "$ROOT" && git branch --show-current 2>/dev/null || echo '?')"
echo "Node:   $(node -v 2>/dev/null || echo missing)"
echo
if [[ -f "$ROOT/docs/dev/STATE.md" ]]; then
  sed -n '1,40p' "$ROOT/docs/dev/STATE.md"
else
  echo "STATE.md missing"
  exit 1
fi
