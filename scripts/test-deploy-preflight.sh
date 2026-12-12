#!/usr/bin/env bash
set -euo pipefail
root=$(cd "$(dirname "$0")/.." && pwd)
temp=$(mktemp -d)
trap 'rm -rf -- "$temp"' EXIT
touch "$temp/env"
mkdir "$temp/bin"
cat > "$temp/bin/docker" <<'EOF'
#!/usr/bin/env bash
echo called >> "$TEST_DOCKER_LOG"
EOF
chmod +x "$temp/bin/docker"
export PATH="$temp/bin:$PATH" TEST_DOCKER_LOG="$temp/calls"
export IMAGE_PREFIX=ghcr.io/example/incidentai IMAGE_TAG=abc APP_VERSION=abc

if DEPLOY_ENV_FILE=relative bash "$root/scripts/deploy.sh" >/dev/null 2>&1; then exit 1; fi
if DEPLOY_ENV_FILE="$temp/missing" bash "$root/scripts/deploy.sh" >/dev/null 2>&1; then exit 1; fi
if DEPLOY_ENV_FILE="$temp/env" APP_VERSION=other bash "$root/scripts/deploy.sh" >/dev/null 2>&1; then exit 1; fi
if DEPLOY_ENV_FILE="$temp/env" DEPLOY_COMPOSE_OVERRIDE=relative bash "$root/scripts/deploy.sh" >/dev/null 2>&1; then exit 1; fi
if [[ -e "$TEST_DOCKER_LOG" ]]; then echo 'Docker se invocó antes de validar.' >&2; exit 1; fi
DEPLOY_ENV_FILE="$temp/env" bash "$root/scripts/deploy.sh"
[[ $(wc -l < "$TEST_DOCKER_LOG") -eq 4 ]]
echo 'Validaciones previas de despliegue: correctas (Docker simulado).'
