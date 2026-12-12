# Informe final de gestión de configuración — IncidentAI

**Estado:** borrador para revisión del equipo. **Fecha de corte:** 11 de diciembre de 2026, hora de Santo Domingo. **Responsables:** Joseidy (frontend), Johansell (backend y CI) y Jorge (IA e infraestructura). La publicación de una versión no supone la aprobación académica ni la aprobación de todos los RFC y ADR.

## 1. Objetivo y alcance

IncidentAI permite registrar y gestionar incidencias informáticas y solicitar un análisis con IA local. Este informe identifica los elementos controlados, sus versiones, los cambios integrados y las evidencias disponibles para la presentación de la semana 4.

El alcance incluye frontend HTML/CSS/JavaScript y Nginx; backend Python/FastAPI, SQLAlchemy y Pydantic; PostgreSQL; Ollama y Qwen3.5-4B; Docker y Compose; pruebas; workflows; documentación y scripts. Se excluyen credenciales, `.env`, datos de usuarios y pesos del modelo.

## 2. Arquitectura y configuración

El navegador accede a Nginx, que reenvía las solicitudes al backend. FastAPI guarda incidencias en PostgreSQL y solicita análisis a Ollama. `ai-init` prepara el modelo. Hay cuatro imágenes propias y cinco servicios: `frontend`, `backend`, `db`, `ollama` y `ai-init`. Los volúmenes `pgdata` y `ollama_data` conservan datos y modelo. La aplicación puede gestionar incidencias sin IA disponible. Ver [arquitectura](architecture.md) y [despliegue](deployment.md).

Los elementos de configuración incluyen código y pruebas, Dockerfiles, Compose base/GPU/producción, `.env.example`, dependencias, GitHub Actions, scripts, README, guía de usuario, RFC, ADR, líneas base y evidencias. Los archivos `.env` reales permanecen fuera de Git.

## 3. Versiones y líneas base

| Referencia | Identificación | Estado |
|---|---|---|
| LB-01 | [`baseline-1.0`](https://github.com/llilli123/incidentai/releases/tag/baseline-1.0) | Release inicial preliminar. |
| LB-02 | [`baseline-2.0`](https://github.com/llilli123/incidentai/releases/tag/baseline-2.0), `d4cb73a` | Release de integración; ver [documentación](baseline-2.0.md). |
| `v1.0.0` | [Release](https://github.com/llilli123/incidentai/releases/tag/v1.0.0), `b8c16193589cd8299e4ed27c36e8657e24f1391d` | Publicada. La [candidatura LB-03](baseline-LB-03.md) está documentada, con aprobación del equipo pendiente. |
| `main` al corte de las evidencias | `7ebdadd923af0d25d0eeee4e5d42ce6f7e1bb785` | Posterior a `v1.0.0`; incorpora despliegue temporal y documentación. El informe se preparó después de ese commit. |

El índice se encuentra en [baselines.md](baselines.md). La etiqueta `v1.0.0` no se ha movido para incluir los cambios posteriores.

## 4. Gestión de cambios y trazabilidad

El equipo utiliza `main`, `develop` y ramas `feature/*`. Entre las integraciones se encuentran [PR #2](https://github.com/llilli123/incidentai/pull/2), [PR #3](https://github.com/llilli123/incidentai/pull/3), [PR #4](https://github.com/llilli123/incidentai/pull/4), [PR #5](https://github.com/llilli123/incidentai/pull/5), [PR #6](https://github.com/llilli123/incidentai/pull/6) y [PR #7](https://github.com/llilli123/incidentai/pull/7). Los cambios propuestos se relacionan con [RFC-005](rfc/RFC-005.md) a [RFC-011](rfc/RFC-011.md), además de las decisiones registradas en `docs/adr/`.

La regla solicitada para commits nuevos es incluir el identificador y enlace del RFC. Hay excepciones históricas, incluidos `b3b7912` y `641597c`; hubo trabajo directo en `main` y merges anteriores sin PR individuales. Se registran sin reescribir la historia. En la consulta de esta revisión no se encontraron revisiones formales registradas en los PR #3 a #7. Los RFC y ADR conservan sus estados reales; las aprobaciones faltantes deben ser realizadas y registradas por el equipo.

## 5. Pruebas y evidencias

| Evidencia | Resultado y alcance |
|---|---|
| [CI de `v1.0.0`](https://github.com/llilli123/incidentai/actions/runs/48917510101) | 25 pruebas contra PostgreSQL, validaciones y publicación de imágenes. `deploy` permanente omitido. |
| [CI/CD de `main` `7ebdadd`](https://github.com/llilli123/incidentai/actions/runs/48921936377) | CI y publicación exitosos; despliegue temporal con IA simulada exitoso; `deploy` permanente omitido. |
| [Backend](evidencias/backend/README.md) | Pruebas API y evidencia de PostgreSQL; la evidencia de persistencia identifica su propio SHA. |
| [Aceptación frontend](evidencias/frontend/pruebas-aceptacion.md) | Resultados y capturas sobre `641597c`; algunos datos de entorno y observaciones aún requieren completar. |
| [IA local previa](evidencias/m3/RESULTADOS.md) | Inferencias reales en revisiones anteriores. En una prueba local posterior de `b8c1619` se observó un análisis en 39,6 s con 100 % GPU, persistencia tras reiniciar PostgreSQL y recuperación de Ollama. |

Las pruebas automatizadas usan IA simulada y no miden la calidad de Qwen. La prueba temporal de GitHub utiliza una máquina efímera y no demuestra persistencia tras terminar el job. Los análisis son sugerencias que requieren revisión humana.

## 6. CI/CD y despliegue

CI ejecuta Pytest, comprueba JavaScript y Compose, construye cuatro imágenes y valida Nginx. CD se activa en push a `main`, llama CI y publica imágenes por SHA. El job `deploy-sandbox` ejecuta el script con una configuración de prueba y Ollama simulado en un runner alojado por GitHub. El job `deploy` permanente requiere `DEPLOY_ENABLED=true` y un runner autorizado; se omitió en las ejecuciones citadas.

El script de despliegue se ejecutó localmente con imágenes publicadas de `b8c1619`, en un proyecto aislado. No hay evidencia de despliegue automático a servidor permanente ni de rollback ejecutado. Ver [procedimiento y recuperación](deployment.md).

## 7. Hallazgos y pendientes

1. Registrar revisión y aprobación del equipo de la línea base y de los RFC/ADR que correspondan.
2. Completar los datos faltantes de aceptación frontend y ensayar el recorrido de la revisión que se presente.
3. Probar instalación limpia en otro equipo y recuperación de una versión anterior; la prueba local reutilizó una copia del modelo.
4. Decidir si el despliegue temporal satisface el requisito del profesor o si se necesita un servidor permanente aislado.
5. Revisar el informe y la presentación entre los tres integrantes y registrar las aprobaciones reales.

## 8. Recuperación y cierre

Seleccionar la release y SHA compatibles, conservar los volúmenes y seguir [despliegue y recuperación](deployment.md). Una reversión de imágenes no restaura la base de datos; comprobar respaldos y compatibilidad de esquema antes de cualquier recuperación. No ejecutar `docker compose down -v` para la demostración.

**Revisión del equipo:** pendiente de completar con nombres, fechas y observaciones reales.
