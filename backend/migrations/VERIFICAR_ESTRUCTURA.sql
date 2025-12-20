

USE gym_db1;


SELECT 'TABLA SOCIOS - COLUMNAS EXISTENTES:' AS '';
DESCRIBE socios;


SELECT 'TABLA CLASES - COLUMNAS EXISTENTES:' AS '';
DESCRIBE clases;


SELECT 'TABLA EQUIPAMIENTO - COLUMNAS EXISTENTES:' AS '';
DESCRIBE equipamiento;


SELECT 'TABLA VISITAS - EXISTENCIA Y ESTRUCTURA:' AS '';
SELECT COUNT(*) AS 'Tabla visitas existe?' FROM information_schema.tables 
WHERE table_schema = 'gym_db1' AND table_name = 'visitas';



SELECT 'TABLA PAGOS - EXISTENCIA:' AS '';
SELECT COUNT(*) AS 'Tabla pagos existe?' FROM information_schema.tables 
WHERE table_schema = 'gym_db1' AND table_name = 'pagos';



SELECT 'TABLA INSCRIPCIONES - EXISTENCIA:' AS '';
SELECT COUNT(*) AS 'Tabla inscripciones existe?' FROM information_schema.tables 
WHERE table_schema = 'gym_db1' AND table_name = 'inscripciones';


SELECT 'TABLA ASISTENCIAS - EXISTENCIA:' AS '';
SELECT COUNT(*) AS 'Tabla asistencias existe?' FROM information_schema.tables 
WHERE table_schema = 'gym_db1' AND table_name = 'asistencias';


SELECT 'TABLA COMUNICACION_PLANTILLAS - EXISTENCIA:' AS '';
SELECT COUNT(*) AS 'Tabla comunicacion_plantillas existe?' FROM information_schema.tables 
WHERE table_schema = 'gym_db1' AND table_name = 'comunicacion_plantillas';


SELECT 'TABLA COMUNICACION_HISTORIAL - EXISTENCIA:' AS '';
SELECT COUNT(*) AS 'Tabla comunicacion_historial existe?' FROM information_schema.tables 
WHERE table_schema = 'gym_db1' AND table_name = 'comunicacion_historial';


SELECT 'TABLA MANTENIMIENTO_PROGRAMADO - EXISTENCIA:' AS '';
SELECT COUNT(*) AS 'Tabla mantenimiento_programado existe?' FROM information_schema.tables 
WHERE table_schema = 'gym_db1' AND table_name = 'mantenimiento_programado';


SELECT 'TABLA MANTENIMIENTO_HISTORIAL - EXISTENCIA:' AS '';
SELECT COUNT(*) AS 'Tabla mantenimiento_historial existe?' FROM information_schema.tables 
WHERE table_schema = 'gym_db1' AND table_name = 'mantenimiento_historial';


SELECT 'RESUMEN - TODAS LAS TABLAS EN gym_db1:' AS '';
SELECT table_name AS 'Nombre de Tabla', 
       table_rows AS 'Filas Aproximadas',
       ROUND(((data_length + index_length) / 1024 / 1024), 2) AS 'Tamaño (MB)'
FROM information_schema.tables 
WHERE table_schema = 'gym_db1'
ORDER BY table_name;
