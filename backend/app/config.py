import os

DATABASE_URL = os.getenv('DATABASE_URL', 'postgresql+psycopg://incidentai:incidentai@localhost:5432/incidentai')
LLM_BASE_URL = os.getenv('LLM_BASE_URL', 'http://ollama:11434').rstrip('/')
LLM_MODEL = os.getenv('LLM_MODEL', 'incidentai-qwen:local')
LLM_TIMEOUT_SECONDS = float(os.getenv('LLM_TIMEOUT_SECONDS', '180'))
APP_VERSION = os.getenv('APP_VERSION', '0.1.0-dev')
