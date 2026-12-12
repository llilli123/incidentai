# Arquitectura v1.2
```mermaid
flowchart LR
  U[Navegador] --> F[frontend: Nginx]
  F --> B[backend: FastAPI]
  B --> D[(db: PostgreSQL)]
  B --> O[ollama: Qwen]
  I[ai-init temporal] --> O
  D --- V[(pgdata)]
  O --- M[(ollama_data)]
```
Cuatro Dockerfiles en frontend/, backend/, database/, ai/. El quinto contenedor usa la imagen ai. Nginx publica 127.0.0.1:8000 y reenvía /api, /health, /docs, /redoc y /openapi.json a backend:8000. No se publica PostgreSQL ni Ollama. No se necesita CORS para el frontend del mismo origen.

## Contrato REST
- GET /health: estado API/BD y version; GET /health/ai: disponibilidad del alias.
- GET /api/incidents: lista; GET /api/incidents/{id}: detalle o 404.
- POST /api/incidents: {title, description}, 201. Título 1–150; descripción 1–4000 caracteres.
- POST /api/incidents/{id}/analyze: 200 y registro actualizado; 502 JSON inválido, 503 IA caída, 504 timeout. Conserva registro previo si falla.
- PATCH /api/incidents/{id}: {status}, 200; 404 si no existe, 422 si el estado no es válido o hay campos extra. DELETE /api/incidents/{id}: 204 sin cuerpo, 404 si no existe (implementados, RFC-006).

Tabla incidents: id, title, description, status, category, priority, ai_summary, ai_possible_cause, ai_solution, created_at, updated_at, analyzed_at. Estados: pendiente, en_proceso, resuelta. Categorías: red, base_de_datos, backend, frontend, infraestructura, seguridad, otro. Prioridades: baja, media, alta, critica. El contrato de IA devuelve categoria, prioridad, resumen, posible_causa, solucion_sugerida. Esquema gestionado por SQLAlchemy en el MVP; script de PostgreSQL configura UTC, no crea tablas duplicadas. Evolución de esquema mediante migraciones pendientes.

## Inicio y límites
PostgreSQL sano permite iniciar el backend; cuando el backend está sano, inicia el frontend. En paralelo, Ollama inicia y `ai-init` prepara el modelo. El backend no espera a que termine `ai-init`: el CRUD puede funcionar mientras la IA se prepara o si esta falla. Revisar `ai-init` si el modelo no está disponible. El LLM no ejecuta comandos. No introducir secretos ni publicar la aplicación sin autenticación.
