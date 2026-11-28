#!/usr/bin/env bash
set -euo pipefail
: "${DEPLOY_ENV_FILE:?Indica ruta absoluta a .env en el runner}"
: "${IMAGE_PREFIX:?Indica prefijo GHCR}"
: "${IMAGE_TAG:?Indica SHA}"
files=(-f docker-compose.yml -f docker-compose.prod.yml)
if [[ "${DEPLOY_GPU:-false}" == true ]]; then files+=(-f docker-compose.gpu.yml); fi
compose=(docker compose --env-file "$DEPLOY_ENV_FILE" "${files[@]}")
"${compose[@]}" config --quiet
"${compose[@]}" pull
"${compose[@]}" up -d --no-build --remove-orphans
for ((i=0;i<90;i++)); do
  if "${compose[@]}" exec -T backend python -c "import os,json,urllib.request; h=json.load(urllib.request.urlopen('http://frontend/health',timeout=5)); assert h['version']==os.environ['APP_VERSION']; urllib.request.urlopen('http://frontend/',timeout=5); urllib.request.urlopen('http://frontend/health/ai',timeout=5)"; then
    echo 'Despliegue verificado desde Nginx'; exit 0
  fi
  sleep 10
done
"${compose[@]}" ps -a
# TODO: rollback automatizado a revisión e imágenes anteriores.
echo 'Despliegue no verificado; revisar logs y restaurar revisión anterior.' >&2
exit 1
