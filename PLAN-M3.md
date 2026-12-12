# Plan de trabajo M3

## Revisión de semana 4 — 2026-12-11

- Verificada: [prueba automática de despliegue temporal](https://github.com/llilli123/incidentai/actions/runs/48921410163) del commit `ce7358bc69eb6ac06daee55292c7b39f37041448` en runner alojado por GitHub con IA simulada; no sustituye el despliegue permanente ni la inferencia real.
- Release [`v1.0.0`](https://github.com/llilli123/incidentai/releases/tag/v1.0.0) publicada sobre `b8c16193589cd8299e4ed27c36e8657e24f1391d`; documentación de LB-03 actualizada posteriormente, aprobación del equipo pendiente.

- En progreso: validaciones previas de despliegue y documentación de LB-03, propuestas en RFC-011.
- Verificada para `641597c`: [CI y publicación de cuatro imágenes](https://github.com/llilli123/incidentai/actions/runs/47523073067); no es evidencia de una revisión posterior.
- Bloqueada: demostración real de despliegue y recuperación, a falta de runner aislado autorizado. El job `deploy` fue omitido. La IA y la integración final requieren volver a comprobarse en el SHA definitivo.
- Pendientes: revisión y aprobación del equipo, PR, CI del commit final y release `v1.0.0`. No se han creado etiquetas nuevas.

Actualizado: 2026-12-03. Rama inicial: `feature/ai-integration`, HEAD `d077001`. Árbol inicial limpio. Los estados reflejan pruebas reales, no intención.

| Etapa | Estado | Criterio de aceptación |
|---|---|---|
| Preparación | En progreso | Revisar repositorio, documentos, ramas, RFC, entorno y riesgos; registrar plan. |
| 1. Ollama y Qwen | Verificada | Imagen construida; alias persistente, ai-init 0 e inferencia real en GPU y CPU. |
| 2. Servicio IA | Verificada | Contrato Pydantic conservado; pruebas simuladas y seis casos reales en español, con fallos controlados. |
| 3. Compose e integración | Implementada sin verificar | Pruebas parciales exitosas en dos árboles locales; falta integrar ramas con autorización, instalación limpia y PATCH/DELETE de M2. |
| 4. CD | Implementada sin verificar | CI encadenado y publicación por SHA existentes revisados; sintaxis de despliegue y Compose de producción validadas. Pipeline, publicación, despliegue y recuperación reales pendientes de autorización y entorno. |
| 5. SCM y evidencias | En progreso | RFC y ADR propuestos, evidencias y borrador de línea base preparados; aprobación, commits con URL verificable, PR y etiquetas pendientes. |

## Inspección inicial

- Repositorio bajo `incidentai/`; las rutas solicitadas existen. Ramas remotas locales registradas en `d077001`; no se ha actualizado la información remota.
- RFC locales 001–004; no hay RFC-008 ni RFC-009 en el checkout. Las ramas remotas consultadas apuntan a las mismas revisiones locales; coordinar la reserva de números y la aprobación con el equipo.
- Existe etiqueta local `baseline-1.0` en `53c32770522007a45103599c6083460a61683217`; no crear otra sin autorización.
- Docker Desktop 29.9.2 y Compose 5.6.1; acceso al motor disponible fuera del entorno restringido. NVIDIA RTX 4050, 6141 MiB, controlador 621.24; uso real dentro del contenedor sin comprobar.
- El backend espera a ai-init, lo que impide arranque independiente. Los endpoints PATCH/DELETE están pendientes de M2.
- Ollama `0.40.17` y `qwen3.5:4b-q4_K_M` aparecen en sus registros oficiales; compatibilidad real pendiente.
- No se encontró `.env`; para pruebas usar `--env-file .env.example` sin crear ni revelar credenciales reales.
- `docker compose config --quiet` validó las configuraciones base, GPU y producción con valores de ejemplo; no prueba la ejecución.
- Imagen IA construida. El primer ai-init falló por la interpretación de `:local` de Ollama 0.40.17; tras crear también el manifiesto `:latest` con las mismas capas, la segunda ejecución terminó con código 0, sin descargar los pesos de nuevo. La inferencia real respondió OK; `ollama ps` mostró 100% GPU y contexto 4096. Tras recrear el servidor sin GPU, otra inferencia respondió OK y `ollama ps` mostró 100% CPU; el volumen conservó los modelos.
- Pytest local: 17 pasaron, con advertencia de dependencia y error de limpieza SQLite en Windows al terminar; coordinar `backend/tests/conftest.py` con M2. Seis casos reales cumplen el esquema y sus categorías esperadas: ver `docs/evidencias/m3/inferencia-2026-12-03.jsonl`. Las sugerencias son orientativas y necesitan revisión humana.
- `feature/devops` está en el árbol separado `../incidentai-devops`, sin merge. Se construyeron las cuatro imágenes; en Compose modificado se comprobó arranque y alta/consulta con Ollama apagado, error 503 de análisis, recuperación y persistencia del análisis tras reiniciar PostgreSQL. La respuesta integral clasificó el caso PostgreSQL como infraestructura en lugar de base_de_datos. No hay DELETE para limpiar el registro de prueba id 1.
- Compose de producción contiene cinco servicios sin `build`; `bash -n scripts/deploy.sh` pasó fuera de la restricción inicial de Git Bash. No se ejecutó el script de despliegue ni CI remoto.
- El cambio de rama y la integración de IA a DevOps requieren preservar trabajo local y el flujo de aprobación; no hacer merge ni push sin autorización.

## Registro y bloqueos

- Actions, GHCR, despliegue, PR y publicación de RFC: no autorizados, pendientes de intervención de Jorge.
- No se asumirán como verificados GPU, modelo, persistencia, pipeline o despliegue sin evidencia de ejecución.

## Revisión del 2026-12-04

- Referencias remotas actualizadas: `develop` d077001; frontend ff58fe8, backend 885e41e y CI 06d2854. RFC-008/009 aún no están publicados en sus ramas; los commits M3 que necesitan enlaces reales siguen bloqueados.
- Prueba de IA: 14 aprobadas; seis inferencias reales válidas. Una combinación temporal de backend remoto y IA local pasó 23 pruebas con SQLite y 23 con PostgreSQL temporal aislado; no es una revisión integrada ni prueba de interfaz. SQLite volvió a mostrar error de limpieza al salir en Windows.
- GitHub informa workflows CI y CD con estado individual `active`; la política global de Actions no se ha verificado. La única ejecución consultada, [CD 46147012264](https://github.com/llilli123/incidentai/actions/runs/46147012264), tuvo CI exitoso y publicación fallida con `denied` del registro; despliegue omitido. La causa exacta del rechazo de GHCR requiere investigación.
- No hay PR abiertos en la consulta realizada. El frontend depende de PATCH/DELETE de la rama backend; develop aún no contiene ninguna de esas ramas ni los cambios locales M3. Documentar la etiqueta existente y completar evidencias antes de aprobar línea base.
