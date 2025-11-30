#!/usr/bin/env bash
set -euo pipefail
PORT="${PORT:-8080}"
OUT="/tmp/cloudflared-${PORT}.out"
URL_INPUT="${1:-}"

if [[ -z "$URL_INPUT" ]]; then
  if [[ -f "$OUT" ]]; then
    URL_INPUT=$(grep -o "https://[a-zA-Z0-9.-]*trycloudflare.com" "$OUT" | tail -n1 || true)
  fi
fi

if [[ -z "$URL_INPUT" ]]; then
  echo "使い方: PORT=8080 ./qr-tunnel.sh <url>  (または cloudflaredログ ${OUT} から自動抽出)" >&2
  exit 1
fi

echo "URL: $URL_INPUT"
if command -v npx >/dev/null 2>&1; then
  npx --yes qrcode-terminal "$URL_INPUT"
else
  echo "npxがありません。URLを手動でQR化してください。" >&2
fi
