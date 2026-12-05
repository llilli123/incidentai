# Línea base funcional — borrador

Estado: propuesta, sin aprobación ni etiqueta. Fecha de preparación: 2026-12-03. Responsable M3: Jorge; responsables M1 y M2: Joseidy y Johansell.

- Identificador, fecha efectiva, commit exacto y etiqueta Git: pendientes de aprobación y de integración. No usar `baseline-1.0` para esta propuesta: ya existe y apunta a `53c32770522007a45103599c6083460a61683217`.
- Objetivo: congelar una revisión reproducible que complete el alcance funcional acordado.
- Alcance y elementos: frontend, backend, base de datos, IA, cuatro Dockerfiles, tres configuraciones Compose, dependencias, plantillas de entorno, CI/CD, documentación y pruebas. No incluir `.env`, credenciales, datos ni pesos.
- RFC relacionados: RFC-001, RFC-002, RFC-003 y propuestas RFC-008 y RFC-009. ADR relacionados: ADR-001 a ADR-006, sujetos a sus estados reales.
- Pruebas realizadas y evidencias: registrar SHA integrado y enlaces a las pruebas reales antes de aprobar. Las pruebas parciales M3 no sustituyen la ejecución de la revisión integrada.
- Limitaciones: PATCH/DELETE pendientes en la revisión inicial, PR y ejecución real de CI/CD pendientes, sin aprobación de equipo; integración y clon limpio aún sin comprobar.
- Aprobaciones: pendientes de Joseidy, Johansell y Jorge. No se ha creado etiqueta ni release.
- Recuperación: recuperar la revisión y las cuatro imágenes correspondientes a su SHA, usar configuración externa y volúmenes existentes; comprobar compatibilidad del esquema y respaldos. Consultar `docs/deployment.md`. Las imágenes no restauran datos ni modelos.
