#!/usr/bin/env bash
set -euo pipefail
PORT="${PORT:-8080}"

stop_if_pid() {
  local pid_file="$1"
  if [[ -f "$pid_file" ]]; then
    local pid
    pid=$(cat "$pid_file" || true)
    if [[ -n "$pid" ]] && ps -p "$pid" >/dev/null 2>&1; then
      kill "$pid" && echo "stopped pid $pid" || true
    fi
    rm -f "$pid_file"
  fi
}

stop_if_pid /tmp/mobile-shell-server.pid
stop_if_pid /tmp/cloudflared-${PORT}.pid

# Fallback: stop any matching processes
pkill -f "cloudflared tunnel --url http://127.0.0.1:${PORT}" >/dev/null 2>&1 || true
pkill -f "node server.js" >/dev/null 2>&1 || true
