# IncidentAI — repositorio inicial v1.2
Proyecto final SCM I. Gestión de incidencias tecnológicas con IA local, desarrollado por tres integrantes. Entrega: 12/12/2026.

## Arquitectura
Cuatro imágenes propias: frontend (Nginx + HTML/CSS/JS), backend (FastAPI), database (PostgreSQL 16 con configuración UTC), ai (Ollama + Modelfile). Cinco contenedores: frontend, backend, db, ollama y ai-init (temporal, reutiliza imagen ai). Qwen3.5-4B Q4_K_M se descarga una vez y se prepara como `incidentai-qwen:local`; los pesos quedan en `ollama_data`. El puerto web se publica solo en localhost; los demás servicios son internos.

## Requisitos
Docker Desktop con WSL2 en Windows o Docker Engine y Compose v2 actualizado (soporte de !reset para producción). Internet para primera descarga; espacio y RAM suficientes para modelo e imágenes. GPU NVIDIA opcional. No requiere LM Studio ni Python instalados para ejecución con Docker.

## Inicio (PowerShell)
```powershell
Copy-Item .env.example .env
docker compose up -d --build
docker compose ps -a
docker compose logs -f ai-init
```
En Linux/macOS: `cp .env.example .env`. Si ai-init termina con 0, es normal. La primera ejecución puede tardar. Abrir http://localhost:8000. Swagger: http://localhost:8000/docs; salud API/BD: /health; salud IA: /health/ai. El navegador usa el mismo origen gracias al proxy Nginx.

## GPU (opcional)
```bash
docker compose -f docker-compose.yml -f docker-compose.gpu.yml up -d --build
```
## Pruebas de backend sin Docker
```bash
cd backend
python -m pip install -r requirements-dev.txt
python -m pytest -q
```
SQLite temporal local para pruebas; CI usa PostgreSQL real. La IA se simula en estas pruebas, no en la aplicación.

## Estado del repositorio
Incluye prototipo de crear/listar/detalle y analizar incidencias con API real; interfaz definitiva, PATCH/DELETE, migraciones, pruebas de infraestructura y rollback quedan pendientes. Ver `docs/REPARTO.md`, `docs/CHECKLIST.md` y `docs/Especificacion_v1.2.pdf`. No afirmar que Docker, Qwen o GitHub Actions ya se probaron en vivo.

## Producción local y CI/CD
CI prueba el backend y construye cuatro imágenes. CD publica las cuatro en GHCR con el SHA del commit. El despliegue requiere runner dedicado autorizado, variables de repositorio y .env externo. Ver `docs/deployment.md`. `docker-compose.prod.yml` elimina build y consume imágenes publicadas; no es un Compose independiente. No usar `docker compose down -v` salvo que se quiera borrar los datos y modelos.

## Ramas
main estable, develop integración, feature/frontend, feature/backend, feature/ai-integration y feature/devops. Usar PR, revisiones y commits propios. Nombres de integrantes pendientes de asignación nominal.
