-- Se ejecuta automáticamente al crear el contenedor (docker-entrypoint-initdb.d).
-- Habilita PostGIS, requerido por las columnas "geography" de proveedores
-- (búsqueda "cerca de mí" — PRD secc. 4.1 y 6.2).
CREATE EXTENSION IF NOT EXISTS postgis;
