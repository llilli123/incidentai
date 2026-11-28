#!/bin/sh
set -eu
base=qwen3.5:4b-q4_K_M
model="${LLM_MODEL:-incidentai-qwen:local}"
if ! ollama show "$base" >/dev/null 2>&1; then
  echo "Descargando $base"
  ollama pull "$base"
fi
# Recrear el alias aplica cambios versionados de Modelfile; reutiliza las capas locales.
ollama create "$model" -f /opt/incidentai/Modelfile
ollama run "$model" "Responde únicamente OK." </dev/null
echo "Modelo preparado: $model"
