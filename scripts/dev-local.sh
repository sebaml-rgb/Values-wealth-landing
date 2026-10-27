#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if ! command -v node >/dev/null; then
  echo "Necesitas Node.js instalado."
  exit 1
fi

npm install --silent 2>/dev/null || npm install
npm run cms:install --silent 2>/dev/null || npm run cms:install
npm run cms:seed

echo ""
echo "=== Values Wealth — local ==="
echo "1) Abre en Chrome:  http://localhost:4200"
echo "2) No abras file:// ni index.html directo."
echo "3) Si el CMS Node no corre, la página muestra error — deja esta terminal abierta."
echo "4) WordPress (opcional): npm run wp:up → http://127.0.0.1:8080/wp-admin/install.php"
echo ""

exec npx concurrently -k "npm run cms:dev" "npm run web:dev"
