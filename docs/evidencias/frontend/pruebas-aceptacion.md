# Pruebas de aceptación del frontend

| Dato | Valor |
|---|---|
| Autor | Joseidy |
| Rama | feature/frontend |
| RFC | RFC-005 |
| Revisión probada (SHA completo de `main`) | 641597c8904f42496b92bfbb15fd3e1a3cb8f97b |
| Fecha de la prueba | 10/12 |
| Entorno | Windows, Docker Desktop, CPU / GPU (tachar lo que no aplique) |
| Navegador | Microsoft Edge |
| Instalación | Clon limpio de `main`, `.env` copiado de `.env.example`, `docker compose up -d --build` |

Datos de prueba usados:
- Incidencia A: "Error 500 al conectar con PostgreSQL" (caso de base de datos).
- Incidencia B: "El botón Guardar no responde en el formulario" (caso de frontend).

## Resultados

Marcar con una X el resultado real. Si falla, describir qué se vio.

| # | Prueba | Pasó | Falló | Evidencia | Observaciones |
|---|---|---|---|---|---|
| 1 | Registrar y recargar: la incidencia persiste y los totales del Inicio coinciden con el Historial | x | ☐ | `capturas/01-registrar-historial.png` | |
| 2a | Título vacío rechazado con mensaje claro | x | ☐ | `capturas/02-titulo-vacio.png` | |
| 2b | ID inexistente en `detail.html` muestra error | x | ☐ | `capturas/02-id-inexistente.png` | |
| 3 | Análisis real con IA: aparecen los 5 campos y se conservan al recargar | x | ☐ | `capturas/03-analisis-ia.png` | Tiempo de respuesta observado: ______ |
| 4 | IA apagada (`docker compose stop ollama`): mensaje claro, Analizar deshabilitado y el resto sigue funcionando | x | ☐ | `capturas/04-ia-no-disponible.png` | |
| 5a | Cambiar estado: se conserva al recargar | x | ☐ | `capturas/05-cambio-estado.png` | |
| 5b | Eliminar pide confirmación; al cancelar no pasa nada; al confirmar desaparece | x | ☐ | `capturas/05-confirmar-eliminar.png` | |
| 6a | Responsive en móvil (375 px) sin desbordes | x | ☐ | `capturas/06-movil-375.png` | |
| 6b | Responsive en laptop (1366 px) sin desbordes | x | ☐ | `capturas/06-laptop-1366.png` | |
| 7 | `docker compose exec frontend nginx -t` | x | ☐ | `capturas/07-nginx-t.png` | |
| 8 | `node --check` sobre los 6 archivos de `frontend/js` | x | ☐ | `capturas/08-js-check.png` | Node local / Node en Docker (tachar) |

## Comportamiento comprobado adicionalmente

- Texto con HTML (`<b>prueba</b> & "comillas"`) se muestra como texto, sin interpretarse: ☐ Sí ☐ No
- La barra superior cambia a "IA: no disponible" al detener Ollama y vuelve a "IA: disponible" al iniciarlo: ☐ Sí ☐ No

## Problemas encontrados y limitaciones

"Ninguno observado en esta ejecución"



