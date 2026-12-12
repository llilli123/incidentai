# IncidentAI

IncidentAI es una aplicación web para registrar y gestionar incidencias informáticas con ayuda de inteligencia artificial local.

- Permite registrar, consultar, cambiar de estado y eliminar incidencias.
- A petición del usuario, el modelo **Qwen3.5-4B** (ejecutado con Ollama en el propio equipo) propone una categoría, una prioridad, un resumen, una posible causa y una solución.
- La IA solo **recomienda**: no ejecuta comandos ni modifica sistemas, y sus sugerencias requieren revisión humana.

Proyecto final de la asignatura Gestión de Configuración de Software (SCM I). Equipo: Joseidy (frontend), Johansell (backend, base de datos y CI) y Jorge (IA, DevOps y CD).

## Arquitectura

```
Navegador ──> frontend (Nginx + HTML/CSS/JS) ──> backend (FastAPI) ──> db (PostgreSQL 16) ──> volumen pgdata
                                                        └────────────> ollama (Qwen) ────────> volumen ollama_data
                                                                          ^
                                                                    ai-init (temporal)
```

- **Cuatro imágenes propias:** `frontend`, `backend`, `database` y `ai`.
- **Cinco contenedores:** `frontend`, `backend`, `db`, `ollama` y `ai-init`. `ai-init` reutiliza la imagen `ai`, prepara el modelo y termina.
- Solo el frontend se publica, y únicamente en `127.0.0.1`. PostgreSQL y Ollama son internos.
- Nginx hace de proxy de `/api`, `/health`, `/docs`, `/redoc` y `/openapi.json` hacia el backend.
- La web arranca sin esperar a la IA. Mientras el modelo se prepara o si Ollama está caído, el registro y la gestión de incidencias siguen funcionando, y solo el análisis devuelve un error controlado.

Más detalle en [docs/architecture.md](docs/architecture.md) y [docs/deployment.md](docs/deployment.md).

## Requisitos

- Git.
- Docker Desktop con WSL2 en Windows, o Docker Engine con Compose v2 en Linux. El Compose de producción usa `!reset`, que requiere una versión reciente de Compose.
- Conexión a Internet en la primera ejecución, para descargar las imágenes base y el modelo (varios GB).
- RAM y espacio suficientes para el modelo. GPU NVIDIA opcional.
- No hace falta instalar Python, PostgreSQL ni Ollama en el equipo para ejecutar la aplicación con Docker.

## Instalación e inicio

### 1. Clonar

```powershell
git clone https://github.com/llilli123/incidentai.git
cd incidentai
```

### 2. Configuración (`.env`)

```powershell
Copy-Item .env.example .env
```

En Linux o macOS: `cp .env.example .env`.

| Variable | Uso | Valor de ejemplo |
|---|---|---|
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | Credenciales de PostgreSQL | `incidentai` |
| `DATABASE_URL` | Conexión del backend. Debe coincidir con las tres anteriores | `postgresql+psycopg://incidentai:incidentai@db:5432/incidentai` |
| `LLM_BASE_URL` | Servicio Ollama interno | `http://ollama:11434` |
| `LLM_MODEL` | Alias del modelo preparado por `ai-init` | `incidentai-qwen:local` |
| `LLM_TIMEOUT_SECONDS` | Tiempo máximo de un análisis | `180` |
| `APP_VERSION` | Versión que devuelve `/health` | `0.2.0-dev` |
| `APP_PORT` | Puerto local de la web | `8000` |

Los valores de `.env.example` son **solo para desarrollo local**. En cualquier otro entorno, cambia la contraseña y `DATABASE_URL` a la vez (codificando los caracteres especiales). El archivo `.env` no se sube al repositorio.

### 3. Iniciar

**Opción A: Windows, con `iniciar.bat`.** Haz doble clic en `iniciar.bat` o ejecútalo desde la carpeta del proyecto. El script:

1. Crea `.env` a partir de `.env.example` si no existe.
2. Ejecuta `docker compose up -d --build`.
3. Abre el navegador en el puerto publicado.

Docker Desktop debe estar abierto antes de ejecutarlo.

**Opción B: manual, con CPU (cualquier sistema).**

```powershell
docker compose up -d --build
docker compose ps -a
docker compose logs -f ai-init
```

**Opción C: con GPU NVIDIA (opcional).**

```powershell
docker compose -f docker-compose.yml -f docker-compose.gpu.yml up -d --build
```

Requiere una GPU NVIDIA y que Docker tenga acceso a ella (Docker Desktop con WSL2, o NVIDIA Container Toolkit en Linux).

La primera ejecución puede tardar varios minutos por la descarga del modelo. Es normal que `ai-init` termine con `Exited (0)`.

### 4. Usar

| Dirección | Contenido |
|---|---|
| http://localhost:8000 | Aplicación web (cambia `8000` si modificaste `APP_PORT`) |
| http://localhost:8000/docs | Documentación interactiva de la API (Swagger) |
| http://localhost:8000/health | Estado de la API y de la base de datos |
| http://localhost:8000/health/ai | Estado del modelo de IA |

### 5. Detener sin perder datos

```powershell
docker compose down
```

Los datos (`pgdata`) y el modelo (`ollama_data`) se conservan. **No uses `docker compose down -v`** salvo que quieras borrar la base de datos y el modelo descargado.

## API

| Método y ruta | Respuesta |
|---|---|
| `GET /api/incidents` | 200, lista ordenada de la más reciente a la más antigua |
| `GET /api/incidents/{id}` | 200, o 404 si no existe |
| `POST /api/incidents` | 201. `title` de 1 a 150 caracteres y `description` de 1 a 4000; 422 si no son válidos |
| `PATCH /api/incidents/{id}` | 200. Cuerpo `{"status": "pendiente" \| "en_proceso" \| "resuelta"}`; 422 si el valor no es válido, 404 si no existe |
| `DELETE /api/incidents/{id}` | 204 sin cuerpo, o 404 si no existe |
| `POST /api/incidents/{id}/analyze` | 200 con el análisis guardado. 502 si la respuesta de la IA no es válida, 503 si la IA no está disponible y 504 si se agota el tiempo; en estos casos se conservan los datos previos |
| `GET /health` | 200 con `status`, `database` y `version`; 503 si la BD falla |
| `GET /health/ai` | 200 con `status` y `model`; 503 si el modelo no está disponible |

## Pruebas

### Backend, sin Docker (Python 3.12)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\.venv\Scripts\python.exe -m pytest -v
```

- En local las pruebas usan una base SQLite temporal, que se elimina al terminar.
- Con la variable `TEST_DATABASE_URL` se ejecutan contra un PostgreSQL de prueba. **Nunca la apuntes a la base de datos de la demo.**
- La IA se **simula** en las pruebas. Las pruebas comprueban la API y el manejo de errores, no la calidad de las respuestas del modelo.

### Integración continua (GitHub Actions)

[`ci.yml`](.github/workflows/ci.yml) se ejecuta en cada Pull Request hacia `develop`, a mano (`workflow_dispatch`) y cuando lo invoca el CD en cada push a `main`. Hace lo siguiente:

1. Ejecuta Pytest contra un PostgreSQL 16 de prueba propio del runner.
2. Comprueba la sintaxis de todos los archivos JavaScript con `node --check`.
3. Valida las tres configuraciones de Compose.
4. Construye las cuatro imágenes.
5. Valida la configuración de Nginx.

No descarga el modelo ni ejecuta `ai-init`.

### Despliegue continuo (CD)

[`cd.yml`](.github/workflows/cd.yml) se ejecuta en cada push a `main`:

1. Llama al CI.
2. Publica las cuatro imágenes en GHCR con el SHA del commit como etiqueta.
3. Ejecuta un despliegue temporal en GitHub con IA simulada y comprueba el CRUD. No descarga Qwen ni deja un servidor permanente.
4. El job de despliegue permanente solo se ejecuta si `DEPLOY_ENABLED` es `true` y hay un runner autorizado con la etiqueta `incidentai-deploy`.

Ver [docs/deployment.md](docs/deployment.md).

## Estado de las pruebas

Comprobado (con enlaces y fechas en las evidencias):

- Pytest local: 25 pruebas aprobadas, sin error de limpieza en Windows. Ver [docs/evidencias/backend/](docs/evidencias/backend/).
- API con PostgreSQL 16 real: creación, 422, cambio de estado, borrado y persistencia tras `docker compose down` sin `-v`. Ver [docs/evidencias/backend/](docs/evidencias/backend/).
- CI, publicación en GHCR y despliegue temporal con IA simulada del commit `7ebdadd`: [run 48921936377](https://github.com/llilli123/incidentai/actions/runs/48921936377), con 25 pruebas.
- Release [`v1.0.0`](https://github.com/llilli123/incidentai/releases/tag/v1.0.0): commit `b8c1619`, anterior al job de despliegue temporal.
- Inferencia real de Qwen, CRUD completo y caída/recuperación de la IA en local. Ver [docs/evidencias/m3/RESULTADOS.md](docs/evidencias/m3/RESULTADOS.md) y [docs/baseline-2.0.md](docs/baseline-2.0.md).

Pendiente o no demostrado:

- Despliegue automático permanente: el job `deploy` se ha omitido porque no hay runner autorizado configurado. La prueba temporal de GitHub sí pasó, pero usa IA simulada.
- Si se modifica la revisión de entrega, volver a verificar su CI y documentar su SHA. La etiqueta `v1.0.0` no incluye los cambios posteriores del pipeline.
- Instalación limpia en un equipo distinto y aceptación visual completa del frontend.

## Ramas y control de cambios

- `main`: versión estable.
- `develop`: integración.
- Ramas de trabajo `feature/*`, que se integran en `develop` mediante Pull Request.

La regla del equipo exige incluir el RFC correspondiente en el título y su enlace en el cuerpo de cada commit nuevo. El historial contiene excepciones anteriores documentadas en el informe final:

```
feat(backend): completar CRUD [RFC-006]

RFC: https://github.com/llilli123/incidentai/blob/main/docs/rfc/RFC-006.md
```

Documentación relacionada:

- Propuestas de cambio en [docs/rfc/](docs/rfc/) y decisiones de arquitectura en [docs/adr/](docs/adr/).
- Historial de versiones en [CHANGELOG.md](CHANGELOG.md).
- Líneas base en [docs/baselines.md](docs/baselines.md); LB-03 permanece pendiente de aprobación del equipo.
- Guía de usuario en [docs/user-guide.md](docs/user-guide.md).
