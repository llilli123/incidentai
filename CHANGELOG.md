# Historial de versiones (CHANGELOG)

Este archivo resume los cambios de IncidentAI por versión. Se elaboró a partir del historial de commits de `main` y de las releases publicadas en GitHub. Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/).

Notas de lectura:

- Los SHA son abreviados.
- Una release publicada **no** implica que el equipo o el profesor la hayan aprobado. El estado de cada RFC y ADR se consulta en su propio documento.

## [Sin publicar]: cambios posteriores a v1.0.0

En `main` se añadió una prueba de despliegue temporal alojada por GitHub con IA simulada y se actualizó la documentación de LB-03. Estos cambios no forman parte de la etiqueta `v1.0.0`. [RFC-011]

## [v1.0.0]: 2026-12-11

Release publicada sobre el commit `b8c16193589cd8299e4ed27c36e8657e24f1391d`. [CI y publicación](https://github.com/llilli123/incidentai/actions/runs/48917510101) pasaron con 25 pruebas; el despliegue permanente se omitió. Se probó localmente la aplicación con Qwen y GPU. La publicación no implica aprobación del equipo o del profesor.

### Corregido
- Las pruebas del backend ya no fallan al limpiar la base SQLite temporal en Windows (`PermissionError` en `test.db`). Ahora las conexiones se cierran antes de borrar el archivo. [RFC-006]

### Añadido
- Pruebas de `/health` con 503 cuando la base de datos falla y del orden del listado (más reciente primero). [RFC-006]
- `CHANGELOG.md` y evidencias del backend en `docs/evidencias/backend/`. [RFC-006]

### Cambiado
- README reescrito según el sistema real: instalación, `.env`, CPU/GPU, puerto, `iniciar.bat`, API y estado de las pruebas. [RFC-006, RFC-007]
- `docs/architecture.md` ya no marca PATCH/DELETE como pendientes, y `docs/deployment.md` describe los disparadores reales del CI. [RFC-006, RFC-007]

## [baseline-2.0]: 2026-12-05

Línea base LB-02: versión funcional integrada. Etiqueta sobre `d4cb73a`, publicada el 2026-12-05. Ver [docs/baseline-2.0.md](docs/baseline-2.0.md).

### Añadido
- **Frontend:** dashboard, formulario, historial, detalle, análisis, cambio de estado, eliminación y estado del sistema, con HTML/CSS/JS sin frameworks y Nginx como proxy. También la guía de usuario y la plantilla de pruebas de aceptación. (Joseidy, `a3434a5`, `60022ed`, `ff58fe8`) [RFC-005]
- **Backend:** `PATCH /api/incidents/{id}` para cambiar el estado y `DELETE /api/incidents/{id}` con respuesta 204. `IncidentUpdate` rechaza campos extra. Se añadieron pruebas de 404, 422, borrado y reanálisis. (Johansell, `a6a4571`, `885e41e`) [RFC-006]
- **CI:** se ejecuta en PR a `develop`, a mano o llamado desde CD. Tiene pasos separados con `set -euo pipefail`, `node --check` de todos los archivos JS, validación de los tres Compose, build de las cuatro imágenes y `nginx -t`. (Johansell, `52cbfc4`, `06d2854`) [RFC-007]
- **IA local:** integración y verificación de Ollama/Qwen, con validación del esquema `AIAnalysis` y errores 502/503/504. (Jorge, `046eea2`) [RFC-008]

### Cambiado
- **DevOps:** el backend ya no espera a `ai-init`; la web arranca mientras se prepara el modelo. (Jorge, `6d9b482`) [RFC-009]
- Integración de las cinco ramas en `develop` (`a17c21e`, `4846e4d`, `5c8431e`, `bbb404c`, `fbd1db2`) y documentación de la línea base (`024ec36`). Paso a `main` mediante el PR #2 (`d4cb73a`). [RFC-005 a RFC-009]

### Problemas conocidos de esta versión
- El primer CD de `main` (`4f43045`, 2026-11-28) recibió `denied` de GHCR al publicar. Ejecuciones posteriores publicaron las cuatro imágenes; la causa exacta del rechazo no está confirmada.
- El job `deploy` se omite: no hay runner autorizado.
- Pytest en Windows mostraba un error de limpieza de SQLite al terminar, aunque devolvía código 0. Corregido posteriormente en `v1.0.0`.

## Cambios en `main` después de baseline-2.0 (2026-12-05)

Estos cambios posteriores a `baseline-2.0` están incluidos en `v1.0.0`.

### Añadido
- `iniciar.bat`: inicia la aplicación en Windows con Docker Compose y abre el navegador. (Jorge, `b3b7912`, `763222a`) [RFC-010]

### Observaciones de trazabilidad
- `b3b7912` y el merge `641597c` no llevan identificador RFC.
- `763222a` repite el cambio con `[RFC-010]`.
- Estos commits se subieron directamente a `main`, sin PR. Se registran aquí en lugar de reescribir el historial.

## [baseline-1.0]: 2026-11-28

Línea base LB-01: configuración inicial. Etiqueta sobre `53c3277`, publicada como pre-release el 2026-11-28.

### Añadido
- Repositorio inicial a partir del ZIP v1.2: cuatro Dockerfiles, Compose base/GPU/producción, backend FastAPI con crear/listar/detalle/analizar, prototipo de frontend, CI/CD inicial y especificación. (`4f43045`)
- Descripción general del proyecto en el README. (`371950c`)
- RFC-004: propuesta de desactivación temporal de GitHub Actions. (`bd7bfe8`)
- ADR-005: estrategia de ramas y control de versiones. (`53c3277`)

### Observaciones de trazabilidad
- Los commits de esta etapa, anteriores a la regla de RFC obligatorio, no llevan identificador RFC.

[Sin publicar]: https://github.com/llilli123/incidentai/compare/v1.0.0...main
[v1.0.0]: https://github.com/llilli123/incidentai/releases/tag/v1.0.0
[baseline-2.0]: https://github.com/llilli123/incidentai/releases/tag/baseline-2.0
[baseline-1.0]: https://github.com/llilli123/incidentai/releases/tag/baseline-1.0
