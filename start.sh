#!/usr/bin/env bash
# Forge Portal launcher entrypoint for Quran 85 Mastery.
# Local-first PWA — no backend, no secrets required.
set -euo pipefail
cd "$(dirname "$0")"

PORT="${PORT:-5190}"

if [ ! -d node_modules ]; then
  echo "Installing dependencies…"
  npm install
fi

echo "Starting Quran 85 Mastery on http://localhost:${PORT}"
exec npm run dev -- --port "${PORT}" --strictPort
