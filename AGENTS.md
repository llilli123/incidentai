# Instrucciones permanentes para IncidentAI

- Respetar la propiedad de módulos: M3 mantiene `ai/`, `backend/app/services/ai_service.py`, `backend/tests/test_ai.py`, Compose, `.env.example`, CD y despliegue. Coordinar antes de editar archivos de otros integrantes o contratos compartidos.
- No publicar, fusionar, desplegar, activar Actions ni crear etiquetas sin autorización. No eliminar volúmenes, datos, pesos ni cambios existentes.
- Mantener el stack y el contrato de `AIAnalysis`. No versionar secretos, `.env` ni pesos. Registrar pruebas reales y limitaciones; no presentar simulaciones como inferencia real.
- Mantener `PLAN-M3.md` y RFC/ADR en estado propuesto hasta su aprobación. Los commits requieren RFC y URL real comprobada.
