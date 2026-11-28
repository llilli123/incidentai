from fastapi.testclient import TestClient
from app.main import app
from app.services import ai_service
from app.schemas import AIAnalysis


def test_create_list_and_analyze(monkeypatch):
    answer = AIAnalysis(categoria='base_de_datos', prioridad='alta', resumen='Falla de conexión', posible_causa='Configuración', solucion_sugerida='Revisar logs')
    monkeypatch.setattr(ai_service, 'analyze', lambda *args: answer)
    with TestClient(app) as client:
        assert client.get('/health').status_code == 200
        response = client.post('/api/incidents', json={'title':'Error 500','description':'No conecta a PostgreSQL'})
        assert response.status_code == 201
        item = response.json()
        assert item['status'] == 'pendiente' and item['category'] is None
        assert any(row['id'] == item['id'] for row in client.get('/api/incidents').json())
        result = client.post(f"/api/incidents/{item['id']}/analyze")
        assert result.status_code == 200 and result.json()['priority'] == 'alta'
        assert client.get(f"/api/incidents/{item['id']}").json()['ai_solution'] == 'Revisar logs'

def test_invalid_and_missing():
    with TestClient(app) as client:
        assert client.post('/api/incidents', json={'title':'   ','description':'x'}).status_code == 422
        assert client.get('/api/incidents/2147483647').status_code == 404

def test_ai_failure_preserves_report(monkeypatch):
    def fail(*args): raise ai_service.AIError(503, 'IA no disponible')
    monkeypatch.setattr(ai_service, 'analyze', fail)
    with TestClient(app) as client:
        item = client.post('/api/incidents',json={'title':'Red','description':'Sin conexión'}).json()
        assert client.post(f"/api/incidents/{item['id']}/analyze").status_code == 503
        assert client.get(f"/api/incidents/{item['id']}").json()['category'] is None
