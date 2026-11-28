# Reparto de responsabilidades — 3 integrantes
Asignación provisional: integrante 3 corresponde al coordinador. Los nombres reales deben completarse por el equipo. Trabajar desde develop y abrir PR. No modificar archivos de otro módulo sin coordinar.

## Integrante 1 · Frontend + Nginx
Rama feature/frontend. Propietario: frontend/ (Dockerfile, nginx.conf, HTML, CSS, JS), docs/user-guide.md, ADR-001 compartido con integrante 2.
- Trasladar diseño Figma Make a HTML/CSS/JS vanilla. Completar dashboard, registro, historial y detalle.
- Integrar fetch usando rutas relativas /api/...; mostrar validaciones, carga, error de IA y estados; añadir acciones de PATCH/DELETE cuando estén disponibles.
- Validar Nginx, proxy de Swagger y health, responsive, ausencia de XSS (textContent).
- Entregar imagen frontend y prueba desde navegador. No agregar autenticación, React ni servicios externos.

## Integrante 2 · Backend + PostgreSQL
Rama feature/backend. Propietario: backend/ (excepto app/services/ai_service.py y tests/test_ai.py), database/, ADR-002, contrato REST en architecture.md.
- Completar PATCH y DELETE, validaciones, persistencia y manejo de errores. Mantener el contrato de schemas.py coordinado.
- Revisar Dockerfile backend, Dockerfile database y script UTC; verificar volumen pgdata y PostgreSQL real.
- Evaluar Alembic; no duplicar esquema con SQL. Completar pruebas API/BD, apoyar CI y recuperación de datos.
- Entregar Swagger funcional, pruebas y evidencia de persistencia.

## Integrante 3 · IA local + DevOps
Ramas feature/ai-integration y feature/devops. Propietario: ai/, backend/app/services/ai_service.py, backend/tests/test_ai.py, .github/workflows/, Compose, scripts/, docs/deployment.md, ADR-003/004/006 y RFC-002/003.
- Probar imagen IA, descarga de Qwen3.5-4B Q4_K_M, alias y precarga; ajustar prompt, validación y timeout CPU/GPU.
- Integrar cuatro imágenes en Compose, verificar healthchecks y redes; probar arranque limpio y reinicio sin pérdida.
- Configurar GHCR, runner dedicado, CI/CD, despliegue por SHA, evidencia y recuperación. Integrante 2 apoya pruebas CI/BD; integrante 1 apoya smoke test web.

## Todos
RFC-001, ADR-005 y revisión de documentos. Cada integrante realiza commits y PR reales. Integración: primero contrato, luego backend/DB, frontend y IA; ejecutar Compose y validar el ciclo completo. Cada persona explica su Dockerfile, pruebas y decisiones. No marcar ADR/RFC como aceptados hasta revisarlos.
