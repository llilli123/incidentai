# Despliegue v1.2
## Compose
- docker-compose.yml: cuatro imágenes de desarrollo y cinco contenedores, red interna y dos volúmenes.
- docker-compose.gpu.yml: añade NVIDIA a Ollama; requiere GPU y runtime compatibles.
- docker-compose.prod.yml: elimina build con !reset y referencia cuatro imágenes GHCR por IMAGE_PREFIX e IMAGE_TAG. Combinar siempre con el principal.

## GitHub Actions
El job `deploy-sandbox` prueba automáticamente las imágenes publicadas en un runner temporal alojado por GitHub. Usa el script de despliegue con `DEPLOY_COMPOSE_OVERRIDE` de prueba, un Ollama simulado y una base temporal; comprueba CRUD y análisis simulado. No descarga Qwen ni demuestra despliegue permanente, persistencia tras finalizar el runner o calidad de IA. El job `deploy` existente mantiene el requisito de runner dedicado y configuración expresa.

Evidencia: [run 48921410163](https://github.com/llilli123/incidentai/actions/runs/48921410163), commit `ce7358bc69eb6ac06daee55292c7b39f37041448`: CI, publicación y despliegue temporal exitosos; despliegue permanente omitido.
CI en PR a develop, ejecución manual (workflow_dispatch) e invocación desde CD (workflow_call), según RFC-007; pruebas con PostgreSQL de prueba, IA simulada, node --check de todos los JS, validación de los tres Compose, build de las cuatro imágenes y nginx -t. CD en push a main llama CI, publica `ghcr.io/<owner>/<repo>-{frontend,backend,database,ai}:<sha>` y despliega si DEPLOY_ENABLED=true. ai-init reutiliza ai. No se publican pesos ni .env. El runner debe ser Linux/Bash o entorno equivalente con Docker y Compose v2 actualizado. No usar un runner con acceso a secretos para PR no confiables; repo privado recomendado, main protegido y entorno dedicado.

## Configuración del runner
1. Registrar runner self-hosted con etiqueta incidentai-deploy; dar acceso Docker al usuario del runner. Mantenerlo en un equipo dedicado con espacio y RAM suficientes.
2. Crear .env fuera del checkout (ruta absoluta). Cambiar credenciales y mantener DATABASE_URL consistente; codificar caracteres especiales en URL. Conservar los secretos fuera de Git.
3. Variables GitHub: DEPLOY_ENV_FILE (ruta absoluta), DEPLOY_GPU (true/false), DEPLOY_ENABLED (true cuando listo). Autorizar acceso del repo a los cuatro paquetes GHCR si privados.
4. Para desplegar, cuando se autorice: merge a main. El workflow descarga imágenes, levanta Compose sin build y comprueba web, SHA backend, BD e IA. Si falla, devuelve error. La recuperación es manual; no elimina contenedores huérfanos automáticamente.

## Recuperación manual
Usar checkout de revisión anterior compatible, exportar IMAGE_PREFIX (minúsculas), IMAGE_TAG (SHA anterior), APP_VERSION (mismo SHA) y DEPLOY_ENV_FILE. Ejecutar `bash scripts/deploy.sh`. Restaurar esquema solo si hay migración/backup compatible; no borrar volúmenes. Si la instalación falla, revisar `docker compose ps -a`, `docker compose logs ai-init ollama backend db frontend`; verificar memoria/GPU y red. Primera descarga necesita Internet. No afirmar que el despliegue está probado hasta ejecutarlo en GitHub y el runner.

## Versiones
Ollama 0.40.17 como base propuesta; validar disponibilidad del tag y compatibilidad en build. nginx:alpine, python:3.12-slim y postgres:16-alpine son etiquetas de familia; antes de la entrega fijar tags concretos o digests, y registrar digest del modelo. Las imágenes propias se identifican por SHA del commit, no por latest.
