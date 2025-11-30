#!/usr/bin/env bash
set -euo pipefail
PORT="${PORT:-8080}"
ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
SERVER_LOG="/tmp/mobile-shell-server.log"
CLOUDFLARE_LOG="/tmp/cloudflared-${PORT}.log"
CLOUDFLARE_OUT="/tmp/cloudflared-${PORT}.out"

cd "$ROOT_DIR"

if pgrep -f "node server.js" >/dev/null; then
  echo "server.js already running"
else
  nohup node server.js >"${SERVER_LOG}" 2>&1 &
  echo $! > /tmp/mobile-shell-server.pid
  echo "server.js started on http://127.0.0.1:${PORT} (pid $(cat /tmp/mobile-shell-server.pid))"
fi

if pgrep -f "cloudflared tunnel --url http://127.0.0.1:${PORT}" >/dev/null; then
  echo "cloudflared already running"
else
  nohup cloudflared tunnel --url "http://127.0.0.1:${PORT}" \
    --no-autoupdate --protocol http2 --edge-ip-version auto \
    --logfile "${CLOUDFLARE_LOG}" >"${CLOUDFLARE_OUT}" 2>&1 &
  echo $! > /tmp/cloudflared-${PORT}.pid
  echo "cloudflared started (pid $(cat /tmp/cloudflared-${PORT}.pid))"
  echo "log: ${CLOUDFLARE_LOG} / ${CLOUDFLARE_OUT}"
fi

echo "Waiting for tunnel URL..."
sleep 3
grep -m1 -o "https://[a-zA-Z0-9.-]*trycloudflare.com" "${CLOUDFLARE_OUT}" || true
