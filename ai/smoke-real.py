"""Prueba manual de inferencia real: ejecutar dentro de la red Docker del proyecto."""
import json
from app.services.ai_service import analyze, model_available

cases = [
    ('base_de_datos', 'PostgreSQL rechaza conexiones', 'La aplicación recibe connection refused al conectar con PostgreSQL.'),
    ('backend', 'Error 500', 'El endpoint del backend responde HTTP 500 al procesar una solicitud.'),
    ('frontend', 'Botón sin respuesta', 'El botón de envío de la interfaz no responde al hacer clic.'),
    ('red', 'Conexión de red', 'Un equipo no puede alcanzar la puerta de enlace de su red.'),
    ('seguridad', 'Inicio de sesión sospechoso', 'Se observan múltiples intentos fallidos de inicio de sesión.'),
    ('infraestructura', 'Disco lleno', 'El servidor no puede guardar archivos porque el disco está lleno.'),
]

if not model_available():
    raise SystemExit('Modelo no disponible según el servicio')
for expected, title, description in cases:
    result = analyze(title, description).model_dump()
    print(json.dumps({'esperada': expected, 'obtenida': result}, ensure_ascii=False), flush=True)
