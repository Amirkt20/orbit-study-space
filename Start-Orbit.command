#!/bin/zsh
set -eu
cd -- "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node > /dev/null; then
  echo "Orbit needs Node.js 22.13 or newer. You can still open Orbit.html without a server."
  read -k 1 "?Press any key to close."
  exit 1
fi
if ! node -e 'require("node:sqlite")' 2>/dev/null; then
  echo "Please use a version of Node.js with built-in SQLite."
  read -k 1 "?Press any key to close."
  exit 1
fi
if [[ ! -f worker/index.js ]]; then
  node scripts/assemble.mjs
fi
echo "Orbit is starting. Leave this window open while you study."
echo "Press Control-C to stop the server."
export HOST=127.0.0.1
export PORT=4317
exec node server/start.mjs --open
