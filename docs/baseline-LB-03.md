# LB-03 — candidatura de línea base final

- Fecha de preparación: 2026-12-11. Estado: **borrador; pendiente de revisión y aprobación**.
- Objetivo: identificar la versión integrada para la entrega de IncidentAI.
- Alcance: frontend y Nginx, API y pruebas, PostgreSQL, Ollama y preparación del modelo, Dockerfiles, Compose, CI/CD, documentación y evidencias. Se excluyen credenciales, `.env`, datos y pesos.
- Responsables: Joseidy (frontend), Johansell (backend y CI) y Jorge (IA y DevOps).
- Referencias: RFC-005 a RFC-011 según alcance, ADR-001 a ADR-006, [índice](baselines.md) y [baseline 2.0](baseline-2.0.md).
- Release publicada: [`v1.0.0`](https://github.com/llilli123/incidentai/releases/tag/v1.0.0), creada el 11 de diciembre de 2026 (hora de Santo Domingo); etiqueta sobre `b8c16193589cd8299e4ed27c36e8657e24f1391d`. Esta actualización de documentación es posterior a la etiqueta; no cambia su contenido. Las aprobaciones del equipo siguen pendientes de registro.

## Evidencias y limitaciones

El [run 47523073067](https://github.com/llilli123/incidentai/actions/runs/47523073067) corresponde a `641597c8904f42496b92bfbb15fd3e1a3cb8f97b`: CI y publicación completados, despliegue omitido. No representa un commit posterior. La publicación de imágenes no demuestra el despliegue. La evidencia anterior de IA local está en [RESULTADOS](evidencias/m3/RESULTADOS.md) y corresponde a revisiones anteriores.

Para `v1.0.0`, [CI y publicación](https://github.com/llilli123/incidentai/actions/runs/48917510101) pasaron con 25 pruebas; el job `deploy` fue omitido. Se probó localmente el despliegue de las imágenes del SHA, la interfaz, IA real con GPU y persistencia tras reiniciar PostgreSQL. Pendientes: instalación limpia en otro equipo, recuperación de una versión anterior y despliegue automático permanente. La aprobación de RFC y ADR no se presupone.

**Evidencia posterior a la release:** el [run 48921410163](https://github.com/llilli123/incidentai/actions/runs/48921410163), commit `ce7358bc69eb6ac06daee55292c7b39f37041448`, aprobó CI con 25 pruebas, publicó las imágenes y ejecutó el despliegue temporal en un runner de GitHub. El job verificó CRUD y análisis con IA simulada; el `deploy` permanente se omitió. Este resultado corresponde a una revisión posterior y no modifica la etiqueta `v1.0.0`.

## Recuperación

Seleccionar una revisión anterior compatible y sus imágenes por SHA; usar el archivo de entorno externo y el procedimiento de [despliegue](deployment.md). Conservar los volúmenes de PostgreSQL y Ollama. Antes de recuperar o migrar datos, verificar respaldos y compatibilidad del esquema; cambiar imágenes no restaura la base de datos. Comprobar salud de la web, API, base de datos y modelo; registrar el resultado.
