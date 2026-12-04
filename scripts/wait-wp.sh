#!/usr/bin/env bash
set -euo pipefail
URL="${WP_HEALTH_URL:-http://127.0.0.1:8080/wp-json/values/v1/wealth}"
echo "Esperando WordPress en $URL …"
for i in $(seq 1 60); do
  if curl -fsS "$URL" >/dev/null 2>&1; then
    echo "WordPress listo."
    exit 0
  fi
  sleep 2
done
echo "Timeout: WordPress no respondió en 120s" >&2
exit 1
