# PostgreSQL
Imagen propia basada en postgres:16-alpine. El script inicial fija UTC para nuevas conexiones. El esquema lo crea SQLAlchemy en el MVP; el integrante 2 debe evaluar Alembic para futuras migraciones. No duplicar CREATE TABLE en SQL y ORM. El volumen pgdata conserva los datos. Los scripts init solo se ejecutan con un volumen vacío. No borrar volúmenes para actualizar.
