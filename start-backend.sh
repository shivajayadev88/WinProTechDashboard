#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$SCRIPT_DIR/account-backend"
PORT=8081

if [[ ! -d "$BACKEND_DIR" ]]; then
  printf 'Backend directory not found: %s\n' "$BACKEND_DIR" >&2
  exit 1
fi

"$SCRIPT_DIR/stop-backend.sh"

for attempt in {1..15}; do
  if command -v powershell.exe >/dev/null 2>&1; then
    if powershell.exe -NoProfile -Command "if (Get-NetTCPConnection -LocalPort $PORT -State Listen -ErrorAction SilentlyContinue) { exit 1 } else { exit 0 }"; then
      break
    fi
  elif command -v lsof >/dev/null 2>&1; then
    if ! lsof -tiTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; then
      break
    fi
  else
    printf 'Cannot check whether port %s is free. Install PowerShell or lsof.\n' "$PORT" >&2
    exit 1
  fi
  if [[ "$attempt" -eq 15 ]]; then
    printf 'Port %s is still in use after stopping the previous listener.\n' "$PORT" >&2
    exit 1
  fi
  sleep 1
done

cd "$BACKEND_DIR"
if [[ -f .mvn-workspace-settings.xml ]]; then
  exec mvn -s .mvn-workspace-settings.xml spring-boot:run
else
  exec mvn spring-boot:run
fi
