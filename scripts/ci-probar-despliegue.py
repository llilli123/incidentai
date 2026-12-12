"""Prueba funcional del despliegue temporal; la IA está simulada."""
import json
from urllib.request import Request, urlopen

BASE = 'http://127.0.0.1:18080'


def request(path, method='GET', data=None):
    payload = json.dumps(data).encode() if data is not None else None
    req = Request(BASE + path, data=payload, method=method,
                  headers={'Content-Type': 'application/json'})
    with urlopen(req, timeout=30) as response:
        raw = response.read()
        return response.status, json.loads(raw) if raw else None


status, item = request('/api/incidents', 'POST',
                       {'title': 'Prueba CI', 'description': 'Red simulada'})
assert status == 201
url = f"/api/incidents/{item['id']}"
status, result = request(url + '/analyze', 'POST')
assert status == 200 and result['category'] == 'red'
assert result['ai_summary'] == 'Respuesta simulada de CI'
status, result = request(url, 'PATCH', {'status': 'en_proceso'})
assert status == 200 and result['status'] == 'en_proceso'
status, result = request(url)
assert status == 200 and result['ai_summary'] == 'Respuesta simulada de CI'
status, _ = request(url, 'DELETE')
assert status == 204
print('Despliegue temporal: CRUD y análisis simulado correctos.')
