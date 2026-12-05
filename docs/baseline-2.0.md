# Línea base 2.0 — IncidentAI

## Identificación y alcance

- Identificador: `baseline-2.0`.
- Fecha de preparación: 2026-12-05; la fecha efectiva es la de publicación de la release.
- Objetivo: identificar una versión integrada para demostrar el registro y gestión de incidencias y el análisis con IA local.
- Revisión funcional probada localmente antes de preparar este documento: `fbd1db2e39c14f6935b7821068532e210141294e` (develop). La release se refiere al commit resultante del PR hacia main; el SHA exacto de la release se registra en sus notas y puede consultarse con `git rev-list -n 1 baseline-2.0`.
- Etiqueta prevista: `baseline-2.0`. La etiqueta identifica el commit de la release, no implica que todas las pruebas o aprobaciones estén completas.
- Elementos de configuración: frontend y Nginx; backend FastAPI, modelos y pruebas; PostgreSQL; Ollama, Modelfile e inicializador; cuatro Dockerfiles; Compose base, GPU y producción; plantillas de entorno; workflows CI/CD; scripts y documentación.
- Excluidos: credenciales, archivos `.env`, datos de usuarios y pesos descargados del modelo.

## Responsables y decisiones

- Joseidy: frontend; Johansell: backend y CI; Jorge: IA y DevOps.
- RFC relacionados: RFC-001 a RFC-009, según ámbito de cada cambio. ADR relacionados: ADR-001 a ADR-006. Sus estados individuales deben consultarse en cada documento; la creación de la release no constituye aprobación del equipo.
- Aprobaciones: publicación solicitada por Jorge; revisión y aprobación de Joseidy y Johansell pendientes de registro. No se presume aprobación académica.

## Pruebas y evidencias disponibles

- Sobre la revisión local `fbd1db2`: cuatro builds Docker; validación de las tres configuraciones Compose; 23 pruebas Pytest aprobadas en SQLite, con error de limpieza del archivo temporal al salir en Windows.
- En ejecución local: crear, consultar y analizar una incidencia; persistir y cambiar su estado; eliminarla; consultar con IA detenida; comprobar 503 y recuperación de Ollama. Se probó inferencia real de Qwen con GPU y, previamente, con CPU.
- CI exitoso de ramas M3: [IA 046eea2](https://github.com/llilli123/incidentai/actions/runs/47477180697) y [DevOps 6d9b482](https://github.com/llilli123/incidentai/actions/runs/47477180868). Son revisiones anteriores, no la release integrada.
- [CD histórico fallido](https://github.com/llilli123/incidentai/actions/runs/46147012264): CI pasó, GHCR devolvió `denied` al publicar backend y el despliegue se omitió. Consultar el estado de la nueva ejecución vinculada a main por separado.
- Evidencia local adicional: `docs/evidencias/m3/RESULTADOS.md` y `docs/evidencias/m3/inferencia-2026-12-03.jsonl`.

## Limitaciones conocidas

- No se ha documentado un CI exitoso para el SHA de la release, ni un despliegue automático completo y recuperación comprobada.
- La versión disponible para demostrar se ejecuta localmente. La calidad del análisis puede variar; las recomendaciones requieren revisión humana.
- No se ha demostrado la instalación limpia en otro equipo ni completado la evidencia de aceptación visual del frontend.
- Las integraciones previas a develop se hicieron directamente sin PR individuales; la documentación de despliegue contiene una descripción antigua de los disparadores de CI.
- Las imágenes base de algunas dependencias usan etiquetas de familia, por lo que una reconstrucción futura puede variar.

## Recuperación

1. Consultar la release `baseline-2.0` y verificar el SHA del tag. En una copia de trabajo, seleccionar esa revisión sin sobrescribir trabajo local.
2. Recuperar las imágenes de ese mismo SHA si fueron publicadas; en caso contrario, reconstruir desde esa revisión y registrar la diferencia.
3. Usar un archivo de entorno externo compatible y conservar los volúmenes `pgdata` y `ollama_data`. No ejecutar `docker compose down -v`.
4. Si el esquema o los datos cambiaron, evaluar compatibilidad y respaldos antes de restaurar. Revertir imágenes no restaura la base de datos.
5. Comprobar `/health`, `/health/ai`, frontend e incidencia de prueba; documentar los resultados y limitaciones.
