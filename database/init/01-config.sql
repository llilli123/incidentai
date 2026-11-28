-- Se ejecuta únicamente al crear un volumen vacío.
-- Configuración propia; el ORM es responsable del esquema de incidencias.
SELECT format('ALTER DATABASE %I SET timezone TO %L', current_database(), 'UTC') \gexec
