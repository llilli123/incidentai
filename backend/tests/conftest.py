import os
import tempfile
from pathlib import Path

# CI define DATABASE_URL con PostgreSQL real. Local: SQLite de prueba temporal.
_tmp = tempfile.TemporaryDirectory()
os.environ['DATABASE_URL'] = os.getenv('TEST_DATABASE_URL', 'sqlite:///' + str(Path(_tmp.name) / 'test.db'))
