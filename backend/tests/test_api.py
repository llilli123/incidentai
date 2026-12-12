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


def _create(client, title='Prueba', description='Descripción de prueba'):
    response = client.post('/api/incidents', json={'title': title, 'description': description})
    assert response.status_code == 201
    return response.json()


def test_create_validation():
    with TestClient(app) as client:
        assert client.post('/api/incidents', json={}).status_code == 422
        assert client.post('/api/incidents', json={'title': 'x' * 151, 'description': 'x'}).status_code == 422
        assert client.post('/api/incidents', json={'title': 'x', 'description': 'x' * 4001}).status_code == 422
        item = _create(client, title='  Con espacios  ')
        assert item['title'] == 'Con espacios'
        for field in ('category', 'priority', 'ai_summary', 'ai_possible_cause', 'ai_solution', 'analyzed_at'):
            assert item[field] is None


def test_patch_status_persists():
    with TestClient(app) as client:
        item = _create(client)
        response = client.patch(f"/api/incidents/{item['id']}", json={'status': 'en_proceso'})
        assert response.status_code == 200
        assert response.json()['status'] == 'en_proceso'
        assert client.get(f"/api/incidents/{item['id']}").json()['status'] == 'en_proceso'
        assert client.patch(f"/api/incidents/{item['id']}", json={'status': 'resuelta'}).json()['status'] == 'resuelta'


def test_patch_invalid():
    with TestClient(app) as client:
        item = _create(client)
        url = f"/api/incidents/{item['id']}"
        assert client.patch(url, json={'status': 'cerrada'}).status_code == 422
        assert client.patch(url, json={}).status_code == 422
        assert client.patch(url, json={'status': 'resuelta', 'title': 'otro'}).status_code == 422
        assert client.get(url).json()['status'] == 'pendiente'


def test_delete_then_404():
    with TestClient(app) as client:
        item = _create(client)
        url = f"/api/incidents/{item['id']}"
        response = client.delete(url)
        assert response.status_code == 204
        assert response.content == b''
        assert client.get(url).status_code == 404
        assert client.delete(url).status_code == 404
        assert all(row['id'] != item['id'] for row in client.get('/api/incidents').json())


def test_missing_id_returns_404():
    missing = '/api/incidents/2147483646'
    with TestClient(app) as client:
        assert client.get(missing).status_code == 404
        assert client.patch(missing, json={'status': 'resuelta'}).status_code == 404
        assert client.delete(missing).status_code == 404
        assert client.post(f'{missing}/analyze').status_code == 404


def test_reanalysis_failure_keeps_previous_analysis(monkeypatch):
    first = AIAnalysis(categoria='red', prioridad='media', resumen='Sin red', posible_causa='Cable', solucion_sugerida='Revisar cable')
    monkeypatch.setattr(ai_service, 'analyze', lambda *args: first)
    with TestClient(app) as client:
        item = _create(client)
        url = f"/api/incidents/{item['id']}"
        assert client.post(f'{url}/analyze').status_code == 200

        def timeout(*args): raise ai_service.AIError(504, 'Tiempo agotado')
        monkeypatch.setattr(ai_service, 'analyze', timeout)
        assert client.post(f'{url}/analyze').status_code == 504
        saved = client.get(url).json()
        assert saved['category'] == 'red' and saved['ai_solution'] == 'Revisar cable'
        assert saved['analyzed_at'] is not None


def test_list_returns_newest_first():
    with TestClient(app) as client:
        older = _create(client, title='Anterior')
        newer = _create(client, title='Posterior')
        ids = [row['id'] for row in client.get('/api/incidents').json()]
        assert ids.index(newer['id']) < ids.index(older['id'])


def test_health_returns_503_when_database_fails(monkeypatch):
    from sqlalchemy.exc import OperationalError
    from app import main

    class BrokenEngine:
        def connect(self):
            raise OperationalError('SELECT 1', {}, Exception('conexión rechazada'))

    with TestClient(app) as client:
        monkeypatch.setattr(main, 'engine', BrokenEngine())
        response = client.get('/health')
        assert response.status_code == 503
        assert response.json()['detail'] == 'BD no disponible'
