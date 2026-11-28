import httpx
import pytest
from app.services import ai_service


def test_invalid_response(monkeypatch):
    monkeypatch.setattr(httpx, 'post', lambda *a, **k: httpx.Response(200, request=httpx.Request('POST','http://ollama'), json={'message':{'content':'not-json'}}))
    with pytest.raises(ai_service.AIError) as error:
        ai_service.analyze('Error','Descripción')
    assert error.value.status_code == 502

def test_timeout(monkeypatch):
    def fail(*a, **k): raise httpx.ReadTimeout('timeout')
    monkeypatch.setattr(httpx, 'post', fail)
    with pytest.raises(ai_service.AIError) as error:
        ai_service.analyze('Error','Descripción')
    assert error.value.status_code == 504
