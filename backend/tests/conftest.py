import os
import tempfile
from pathlib import Path

import pytest

# CI define TEST_DATABASE_URL con PostgreSQL de prueba. Local: SQLite temporal.
# DATABASE_URL debe fijarse antes de importar app.database (crea el motor al importarse).
_tmp = None
if os.getenv('TEST_DATABASE_URL'):
    os.environ['DATABASE_URL'] = os.environ['TEST_DATABASE_URL']
else:
    _tmp = tempfile.TemporaryDirectory()
    os.environ['DATABASE_URL'] = 'sqlite:///' + str(Path(_tmp.name) / 'test.db')


@pytest.fixture(scope='session', autouse=True)
def _close_test_database():
    yield
    # Cerrar las conexiones del pool antes de borrar el archivo SQLite:
    # en Windows no se puede borrar un archivo que sigue abierto.
    from app.database import engine
    engine.dispose()
    if _tmp is not None:
        _tmp.cleanup()
