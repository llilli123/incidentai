# Guion para la presentación y demostración de IncidentAI

**Estado:** borrador para ensayar. Duración sugerida: 12–15 minutos, ajustable a la clase. No afirmar que el equipo aprobó este guion hasta que lo revise.

## Antes de iniciar

1. Encender Docker Desktop, comprobar conexión a Internet y preparar el modelo con anticipación. Confirmar el SHA y puerto del entorno elegido. La primera descarga puede tardar varios minutos.
2. Abrir la aplicación, Swagger, [release v1.0.0](https://github.com/llilli123/incidentai/releases/tag/v1.0.0) y el [pipeline de main](https://github.com/llilli123/incidentai/actions/runs/48921936377). Tener capturas como respaldo, identificadas como evidencias previas.
3. Preparar una incidencia de prueba sin información personal. No mostrar `.env` real ni credenciales. No eliminar volúmenes.

## Reparto sugerido

| Parte | Responsable sugerido | Mensaje y acción |
|---|---|---|
| Objetivo y frontend | Joseidy | Explicar el problema; registrar una incidencia y mostrar historial y detalle. |
| API, BD y pruebas | Johansell | Mostrar Swagger, estados, persistencia y CI con 25 pruebas de PostgreSQL. |
| IA, Docker y CD | Jorge | Mostrar análisis, servicios y pipeline. Distinguir despliegue temporal y permanente. |
| Configuración y cierre | Los tres | Enseñar PR, RFC, líneas base, release y pendientes. |

## Demostración paso a paso

1. **Inicio:** con Docker Desktop iniciado, desde la raíz de la copia de trabajo y con `.env` ya preparado, ejecutar `docker compose up -d --build` o `iniciar.bat`. Si es la primera ejecución, copiar `.env.example` a `.env` sin sobrescribir una configuración existente. Para GPU compatible: `docker compose -f docker-compose.yml -f docker-compose.gpu.yml up -d --build`.
2. **Servicios:** ejecutar `docker compose ps -a` y `docker compose logs --tail 20 ai-init`. Explicar que `ai-init` puede terminar con código 0 y que los volúmenes conservan PostgreSQL y el modelo. La IA se prepara en paralelo al backend.
3. **Interfaz:** abrir `http://localhost:8000` si se usa el puerto predeterminado; registrar «Error de conexión de red», consultar el detalle, pulsar **Analizar con IA**, explicar categoría, prioridad, resumen, causa y solución. Indicar que la IA solo recomienda y que una respuesta puede tardar; una prueba real anterior tardó 39,6 s.
4. **Gestión:** cambiar a «En proceso», recargar y verificar el estado. Si se elimina algo, hacerlo únicamente con una incidencia de prueba identificada.
5. **API:** abrir `http://localhost:8000/docs`, enseñar `GET`, `POST`, `PATCH`, `DELETE` y el endpoint de análisis. No ejecutar cambios destructivos sobre registros reales.
6. **CI/CD:** abrir el [run 48921936377](https://github.com/llilli123/incidentai/actions/runs/48921936377); mostrar las pruebas, publicación GHCR y `Despliegue temporal (IA simulada)`. Explicar que el job temporal usa IA simulada y que `deploy` permanente aparece omitido.
7. **Versiones:** enseñar [release v1.0.0](https://github.com/llilli123/incidentai/releases/tag/v1.0.0), su SHA `b8c1619`, [LB-03](baseline-LB-03.md), [PR #6](https://github.com/llilli123/incidentai/pull/6) y [RFC-011](rfc/RFC-011.md). Explicar que el pipeline temporal pertenece a un commit posterior a la release.

## Preguntas probables

- **¿Dónde se guardan los datos?** En el volumen `pgdata`; los modelos se conservan en `ollama_data`.
- **¿Qué pasa si falla IA?** El CRUD sigue disponible; el análisis devuelve un error controlado.
- **¿Qué automatiza CI?** Pytest contra PostgreSQL, sintaxis JavaScript, validación de Compose, builds y Nginx.
- **¿Qué automatiza CD?** Publica imágenes por SHA y ejecuta una prueba temporal en GitHub. El despliegue a servidor permanente sigue pendiente de configuración.
- **¿La IA ejecuta comandos?** No. Sugiere respuestas que una persona debe revisar.
- **¿Cómo recuperar?** Consultar [deployment.md](deployment.md), elegir una versión y SHA compatibles, conservar volúmenes y considerar respaldos y migraciones. El rollback todavía no está demostrado.

## Plan alternativo

Si la descarga o la IA falla, mostrar el CRUD y explicar el error; después presentar las capturas de evidencia y el run de Actions indicando que son pruebas anteriores. No llamar a una simulación una inferencia real ni asegurar que se probó un despliegue permanente.
