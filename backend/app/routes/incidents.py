"""Integrante 2: CRUD. Integrante 3: integración del análisis."""
from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Incident, now
from app.schemas import IncidentCreate, IncidentRead, IncidentUpdate
from app.services import ai_service

router = APIRouter(prefix='/api/incidents', tags=['Incidencias'])

def find_incident(db: Session, incident_id: int) -> Incident:
    item = db.get(Incident, incident_id)
    if item is None:
        raise HTTPException(404, 'Incidencia no encontrada')
    return item

@router.get('', response_model=list[IncidentRead])
def list_incidents(db: Session = Depends(get_db)):
    return db.scalars(select(Incident).order_by(Incident.created_at.desc(), Incident.id.desc())).all()

@router.post('', response_model=IncidentRead, status_code=201)
def create_incident(payload: IncidentCreate, db: Session = Depends(get_db)):
    item = Incident(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item

@router.get('/{incident_id}', response_model=IncidentRead)
def get_incident(incident_id: int, db: Session = Depends(get_db)):
    return find_incident(db, incident_id)

@router.post('/{incident_id}/analyze', response_model=IncidentRead)
def analyze_incident(incident_id: int, db: Session = Depends(get_db)):
    item = find_incident(db, incident_id)
    try:
        result = ai_service.analyze(item.title, item.description)
    except ai_service.AIError as exc:
        raise HTTPException(exc.status_code, str(exc)) from exc
    item.category = result.categoria
    item.priority = result.prioridad
    item.ai_summary = result.resumen
    item.ai_possible_cause = result.posible_causa
    item.ai_solution = result.solucion_sugerida
    item.analyzed_at = now()
    db.commit()
    db.refresh(item)
    return item

@router.patch('/{incident_id}', response_model=IncidentRead)
def update_incident(incident_id: int, payload: IncidentUpdate, db: Session = Depends(get_db)):
    item = find_incident(db, incident_id)
    item.status = payload.status
    db.commit()
    db.refresh(item)
    return item

@router.delete('/{incident_id}', status_code=204, response_class=Response)
def delete_incident(incident_id: int, db: Session = Depends(get_db)):
    item = find_incident(db, incident_id)
    db.delete(item)
    db.commit()
    return Response(status_code=204)
