#!/usr/bin/env bash
set -euo pipefail
: "${DEPLOY_ENV_FILE:?Indica ruta absoluta a .env en el runner}"
: "${IMAGE_PREFIX:?Indica prefijo GHCR}"
: "${IMAGE_TAG:?Indica SHA}"
: "${APP_VERSION:?Indica la misma revision que IMAGE_TAG}"
if [[ "$DEPLOY_ENV_FILE" != /* || ! -f "$DEPLOY_ENV_FILE" ]]; then
  echo 'DEPLOY_ENV_FILE debe ser la ruta absoluta de un archivo existente.' >&2
  exit 1
fi
if [[ "$APP_VERSION" != "$IMAGE_TAG" ]]; then
  echo 'APP_VERSION debe coincidir con IMAGE_TAG.' >&2
  exit 1
fi
files=(-f docker-compose.yml -f docker-compose.prod.yml)
if [[ "${DEPLOY_GPU:-false}" == true ]]; then files+=(-f docker-compose.gpu.yml); fi
if [[ -n "${DEPLOY_COMPOSE_OVERRIDE:-}" ]]; then
  if [[ "$DEPLOY_COMPOSE_OVERRIDE" != /* || ! -f "$DEPLOY_COMPOSE_OVERRIDE" ]]; then
    echo 'DEPLOY_COMPOSE_OVERRIDE debe ser una ruta absoluta existente.' >&2
    exit 1
  fi
  files+=(-f "$DEPLOY_COMPOSE_OVERRIDE")
fi
compose=(docker compose --env-file "$DEPLOY_ENV_FILE" "${files[@]}")
"${compose[@]}" config --quiet
"${compose[@]}" pull
"${compose[@]}" up -d --no-build
for ((i=0;i<90;i++)); do
  if "${compose[@]}" exec -T backend python -c "import os,json,urllib.request; h=json.load(urllib.request.urlopen('http://frontend/health',timeout=5)); assert h['version']==os.environ['APP_VERSION']; urllib.request.urlopen('http://frontend/',timeout=5); urllib.request.urlopen('http://frontend/health/ai',timeout=5)"; then
    echo 'Despliegue verificado desde Nginx'; exit 0
  fi
  sleep 10
done
"${compose[@]}" ps -a
# Recuperación manual mediante la revisión anterior: ver docs/deployment.md.
echo 'Despliegue no verificado; revisar logs y restaurar revisión anterior.' >&2
exit 1
