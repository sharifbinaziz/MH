#!/usr/bin/env bash
cd "$(dirname "$0")"
command -v node >/dev/null || { echo "Install Node.js first: https://nodejs.org"; exit 1; }
[ -d backend/node_modules ] || npm install --prefix backend
(sleep 5; (xdg-open http://localhost:5000 || open http://localhost:5000) >/dev/null 2>&1) &
node backend/src/server.js
