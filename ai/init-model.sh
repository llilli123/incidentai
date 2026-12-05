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
# Ollama 0.40 interpreta :local como selector de origen y resuelve el
# nombre sin etiqueta a :latest. Crear ambos manifiestos con los mismos
# parámetros y capas mantiene utilizable el alias público solicitado.
case "$model" in
  *:local) ollama create "${model%:local}:latest" -f /opt/incidentai/Modelfile ;;
esac
ollama run "$model" "Responde únicamente OK." </dev/null
echo "Modelo preparado: $model"
