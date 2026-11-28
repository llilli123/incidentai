from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from app import models  # registra el ORM antes de create_all
from app.config import APP_VERSION, LLM_MODEL
from app.database import Base, engine
from app.routes.incidents import router
from app.services.ai_service import model_available

@asynccontextmanager
async def lifespan(app):
    Base.metadata.create_all(engine)  # MVP; evaluar migraciones antes de cambiar esquema.
    yield

app = FastAPI(title='IncidentAI', version=APP_VERSION, lifespan=lifespan)
app.include_router(router)

@app.get('/health')
def health():
    try:
        with engine.connect() as conn:
            conn.execute(text('SELECT 1'))
    except SQLAlchemyError as exc:
        raise HTTPException(503, 'BD no disponible') from exc
    return {'status': 'ok', 'database': 'ok', 'version': APP_VERSION}

@app.get('/health/ai')
def health_ai():
    if not model_available():
        raise HTTPException(503, 'Modelo no disponible')
    return {'status': 'ok', 'model': LLM_MODEL}

