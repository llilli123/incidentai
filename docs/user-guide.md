# Guía de usuario: IncidentAI

## Registrar una incidencia
1. Abre **Nueva incidencia**.
2. Escribe un título (hasta 150 caracteres) y una descripción (hasta 4000).
3. Pulsa **Registrar incidencia**. Queda en estado *Pendiente*.

## Consultar y gestionar
- **Inicio**: totales por estado, estado del sistema y las incidencias más recientes.
- **Historial**: lista completa, con búsqueda por texto y filtro por estado.
- Cambia el **Estado** (Pendiente, En proceso, Resuelta) con el selector de cada incidencia.
- **Eliminar** pide confirmación y no se puede deshacer.

## Analizar con IA
1. Abre el **detalle** de la incidencia.
2. Pulsa **Analizar con IA** y espera: puede tardar unos minutos.
3. Se guardan categoría, prioridad, resumen, posible causa y solución sugerida.

La IA solo sugiere. Revisa su respuesta antes de aplicarla; no ejecuta comandos ni cambia sistemas.

## Errores habituales
| Mensaje | Qué hacer |
|---|---|
| IA: no disponible | Sigue usando el resto de la aplicación; reintenta el análisis más tarde. |
| El modelo tardó demasiado | La incidencia sigue guardada; reintenta. |
| Respuesta no válida de la IA | No se guardó nada; reintenta. |
| La incidencia no existe | Ya fue eliminada; vuelve al historial. |
| No se pudo conectar con el servidor | Comprueba que los contenedores estén activos (`docker compose ps -a`). |
