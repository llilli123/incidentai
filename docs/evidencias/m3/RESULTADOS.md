# Evidencia local M3 — 2026-12-03

Revisiones de partida: `d077001`; pruebas con cambios locales sin commit de los árboles `feature/ai-integration` y `feature/devops`, no representan una revisión integrada. No hay ejecución de pipeline ni despliegue remoto.

- Docker 29.9.2 / Compose 5.6.1; Ollama 0.40.17. Base `qwen3.5:4b-q4_K_M` digest abreviado `d8b0f5e9760c`. Alias `:local` y `:latest` digest abreviado `f9386ce63e8e`.
- `docker compose ... up -d --build ollama ai-init`: primera ejecución terminó 1 por resolución del sufijo `:local`. Tras la corrección, terminó 0 sin descargar de nuevo. `ollama run` respondió OK; `ollama ps`: GPU 100%, y en arranque CPU separado CPU 100%, contexto 4096. La recreación del contenedor conservó los modelos.
- `python -m pytest -q` en backend: 17 pasaron, advertencia de dependencia y error de limpieza de SQLite temporal por archivo abierto en Windows tras terminar; salida del proceso 0. Coordinar con M2, dueño de conftest.
- `ai/smoke-real.py`, ejecutado desde imagen backend por red interna: seis respuestas validadas con Pydantic; categorías coinciden con lo esperado en `inferencia-2026-12-03.jsonl`. No es una garantía general de calidad ni de seguridad.
- En árbol DevOps se construyeron cuatro imágenes; validación Compose base/GPU/prod pasó. Con Ollama detenido y backend reiniciado, POST y GET funcionaron y PostgreSQL devolvió la incidencia id 1; el análisis falló con 503. Al restaurar Ollama se analizó y consultó el registro; reiniciar PostgreSQL conservó los campos. El análisis integral clasificó un problema de PostgreSQL como `infraestructura` pese a esperar `base_de_datos`: variabilidad observada frente al primer caso de seis.
- No se probaron PATCH ni DELETE: no están implementados por M2. El registro de prueba id 1 queda en el volumen PostgreSQL. No se probó instalación limpia integrada, ejecución GitHub Actions, GHCR, despliegue ni rollback.

Comandos principales: `docker compose --env-file .env.example ... up -d --build`, `docker compose ... ps -a`, `logs ai-init`, `exec ollama ollama list`, `exec ollama ollama ps`, `nvidia-smi`, `docker compose ... build db frontend`, `docker compose ... stop ollama`, `restart backend`, `restart db`; solicitudes HTTP por `Invoke-RestMethod`; consulta de persistencia mediante `psql` en el contenedor. Variables de ejemplo; no se registraron secretos.
