# LB-03 — candidatura de línea base final

- Fecha de preparación: 2026-12-11. Estado: **borrador; pendiente de revisión y aprobación**.
- Objetivo: identificar la versión integrada para la entrega de IncidentAI.
- Alcance: frontend y Nginx, API y pruebas, PostgreSQL, Ollama y preparación del modelo, Dockerfiles, Compose, CI/CD, documentación y evidencias. Se excluyen credenciales, `.env`, datos y pesos.
- Responsables: Joseidy (frontend), Johansell (backend y CI) y Jorge (IA y DevOps).
- Referencias: RFC-005 a RFC-011 según alcance, ADR-001 a ADR-006, [índice](baselines.md) y [baseline 2.0](baseline-2.0.md).
- SHA definitivo, etiqueta `v1.0.0`, fecha de release y aprobaciones: pendientes; deben constar en las notas de la release una vez confirmado el commit. Este archivo no puede contener su propio SHA final antes de que exista.

## Evidencias y limitaciones

El [run 47523073067](https://github.com/llilli123/incidentai/actions/runs/47523073067) corresponde a `641597c8904f42496b92bfbb15fd3e1a3cb8f97b`: CI y publicación completados, despliegue omitido. No representa un commit posterior. La publicación de imágenes no demuestra el despliegue. La evidencia anterior de IA local está en [RESULTADOS](evidencias/m3/RESULTADOS.md) y corresponde a revisiones anteriores.

Pendientes para el SHA final: CI, instalación limpia, aceptación de frontend, pruebas de integración e IA real, persistencia, despliegue y recuperación. Registrar URL, resultado, fecha y responsables reales, o bloqueo explícito. La aprobación de RFC y ADR no se presupone.

## Recuperación

Seleccionar una revisión anterior compatible y sus imágenes por SHA; usar el archivo de entorno externo y el procedimiento de [despliegue](deployment.md). Conservar los volúmenes de PostgreSQL y Ollama. Antes de recuperar o migrar datos, verificar respaldos y compatibilidad del esquema; cambiar imágenes no restaura la base de datos. Comprobar salud de la web, API, base de datos y modelo; registrar el resultado.
