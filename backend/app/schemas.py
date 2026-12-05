from datetime import datetime
from typing import Literal, Annotated
from pydantic import BaseModel, ConfigDict, StringConstraints

Status = Literal['pendiente', 'en_proceso', 'resuelta']
Category = Literal['red', 'base_de_datos', 'backend', 'frontend', 'infraestructura', 'seguridad', 'otro']
Priority = Literal['baja', 'media', 'alta', 'critica']
Text = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=4000)]

class IncidentCreate(BaseModel):
    title: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=150)]
    description: Text

class IncidentUpdate(BaseModel):
    model_config = ConfigDict(extra='forbid')
    status: Status

class IncidentRead(IncidentCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    status: Status
    category: Category | None
    priority: Priority | None
    ai_summary: str | None
    ai_possible_cause: str | None
    ai_solution: str | None
    created_at: datetime
    updated_at: datetime
    analyzed_at: datetime | None

class AIAnalysis(BaseModel):
    model_config = ConfigDict(extra='forbid')
    categoria: Category
    prioridad: Priority
    resumen: Text
    posible_causa: Text
    solucion_sugerida: Text
