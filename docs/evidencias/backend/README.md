# Evidencias del backend (M2, Johansell)

Evidencias del backend, la base de datos y el CI para la entrega final. Relacionadas con [RFC-006](../../rfc/RFC-006.md) (CRUD y persistencia) y [RFC-007](../../rfc/RFC-007.md) (CI).

Ningún archivo de esta carpeta contiene `.env`, contraseñas reales ni tokens. Las credenciales que aparecen son las de ejemplo de `.env.example`, solo para desarrollo.

| Evidencia | Archivo o enlace | Estado |
|---|---|---|
| Pytest local en Windows (SQLite temporal) | [pytest-local-2026-12-10.txt](pytest-local-2026-12-10.txt) | ✅ 25 pruebas aprobadas, código de salida 0, stderr vacío |
| Corrección de la limpieza de SQLite en Windows | Ver la sección "Limpieza de SQLite" | ✅ Comprobada |
| CI histórico (`641597c`) | [Run 47523073067](https://github.com/llilli123/incidentai/actions/runs/47523073067) | ✅ 23 pruebas, de antes de los cambios de la Semana 4 |
| API con PostgreSQL: creación, 422, cambio de estado, eliminación, consulta `psql` y persistencia tras recrear los contenedores | [postgresql-2026-12-10.txt](postgresql-2026-12-10.txt), generado con [verificar-backend.ps1](verificar-backend.ps1) | ✅ 11 comprobaciones correctas, persistencia OK y 0 fallos. Commit `540f69d`, Docker 29.1.2 |
| Captura de Swagger (`/docs`) | [swagger.png](swagger.png) | ✅ Muestra los 8 endpoints, incluidos PATCH y DELETE |
| CI de la release `v1.0.0` | [Run 48917510101](https://github.com/llilli123/incidentai/actions/runs/48917510101) | ✅ 25 pruebas sobre `b8c16193589cd8299e4ed27c36e8657e24f1391d` |
| CI posterior del pipeline temporal | [Run 48921936377](https://github.com/llilli123/incidentai/actions/runs/48921936377) | ✅ 25 pruebas sobre `7ebdadd923af0d25d0eeee4e5d42ce6f7e1bb785`; no forma parte de la etiqueta `v1.0.0` |

## Limpieza de SQLite

**Problema.** El 9 de diciembre, en Windows, Pytest aprobaba todas las pruebas y devolvía 0, pero al cerrar mostraba:

```
PermissionError: [WinError 32] El proceso no tiene acceso al archivo porque está siendo utilizado por otro proceso: '...\test.db'
```

**Causa.** El motor de SQLAlchemy mantenía abiertas las conexiones del pool sobre `test.db` cuando Python intentaba borrar la carpeta temporal. Windows no permite borrar un archivo abierto.

**Solución.** En [`backend/tests/conftest.py`](../../../backend/tests/conftest.py) se añadió un fixture de sesión. Al terminar todas las pruebas, ese fixture:

1. Ejecuta `engine.dispose()` para cerrar las conexiones.
2. Borra la carpeta temporal.

No se ocultan errores ni se ignoran excepciones, y ninguna aserción cambió. Con `TEST_DATABASE_URL` (como en el CI), no se crea ninguna carpeta temporal y se usa el PostgreSQL de prueba.

**Comprobación (2026-12-10).**

| | Antes | Después |
|---|---|---|
| Pruebas | 23 aprobadas | 25 aprobadas (2 nuevas) |
| Código de salida | 0 | 0 |
| Error de limpieza | `PermissionError` en stderr | stderr vacío |

## Cómo generar la evidencia con PostgreSQL

Con Docker Desktop abierto, desde la raíz del repositorio:

```powershell
powershell -ExecutionPolicy Bypass -File docs\evidencias\backend\verificar-backend.ps1
```

**Qué hace el script:**

1. Levanta `db`, `backend` y `frontend` en un proyecto Compose aislado (`incidentai-evidencia`, puerto 8099), con su propio volumen. No toca la instalación de la demo ni descarga el modelo.
2. Prueba `/health`, `/docs`, la creación, dos validaciones 422, el detalle, el cambio de estado y un 404.
3. Consulta la tabla `incidents` con `psql`.
4. Ejecuta `docker compose down` **sin `-v`** y vuelve a levantar los contenedores. Después comprueba que la incidencia sigue con el mismo ID, título y estado.
5. Elimina la incidencia de prueba (204) y comprueba que devuelve 404.
6. Guarda todo en `postgresql-AAAA-MM-DD.txt` y deja el proyecto detenido sin borrar su volumen.

Para borrar ese volumen de prueba después:

```powershell
docker volume rm incidentai-evidencia_pgdata
```

Para la captura de Swagger, abre http://localhost:8000/docs con la aplicación en marcha y guárdala como `swagger.png` en esta carpeta.
