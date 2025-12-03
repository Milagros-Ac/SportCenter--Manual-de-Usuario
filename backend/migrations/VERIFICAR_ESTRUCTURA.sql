-- Script de Verificación de Estructura de Base de Datos
-- Ejecuta este script en MySQL Workbench para ver qué tablas y columnas ya tienes

USE gym_db1;

-- ===== VERIFICAR TABLA SOCIOS =====
SELECT 'TABLA SOCIOS - COLUMNAS EXISTENTES:' AS '';
DESCRIBE socios;

-- ===== VERIFICAR TABLA CLASES =====
SELECT 'TABLA CLASES - COLUMNAS EXISTENTES:' AS '';
DESCRIBE clases;

-- ===== VERIFICAR TABLA EQUIPAMIENTO =====
SELECT 'TABLA EQUIPAMIENTO - COLUMNAS EXISTENTES:' AS '';
DESCRIBE equipamiento;

-- ===== VERIFICAR SI EXISTE TABLA VISITAS =====
SELECT 'TABLA VISITAS - EXISTENCIA Y ESTRUCTURA:' AS '';
SELECT COUNT(*) AS 'Tabla visitas existe?' FROM information_schema.tables 
WHERE table_schema = 'gym_db1' AND table_name = 'visitas';
-- Si el resultado es 1, ejecuta esta línea para ver su estructura:
-- DESCRIBE visitas;

-- ===== VERIFICAR SI EXISTE TABLA PAGOS =====
SELECT 'TABLA PAGOS - EXISTENCIA:' AS '';
SELECT COUNT(*) AS 'Tabla pagos existe?' FROM information_schema.tables 
WHERE table_schema = 'gym_db1' AND table_name = 'pagos';
-- Si el resultado es 1:
-- DESCRIBE pagos;

-- ===== VERIFICAR SI EXISTE TABLA INSCRIPCIONES =====
SELECT 'TABLA INSCRIPCIONES - EXISTENCIA:' AS '';
SELECT COUNT(*) AS 'Tabla inscripciones existe?' FROM information_schema.tables 
WHERE table_schema = 'gym_db1' AND table_name = 'inscripciones';

-- ===== VERIFICAR SI EXISTE TABLA ASISTENCIAS =====
SELECT 'TABLA ASISTENCIAS - EXISTENCIA:' AS '';
SELECT COUNT(*) AS 'Tabla asistencias existe?' FROM information_schema.tables 
WHERE table_schema = 'gym_db1' AND table_name = 'asistencias';

-- ===== VERIFICAR SI EXISTE TABLA COMUNICACION_PLANTILLAS =====
SELECT 'TABLA COMUNICACION_PLANTILLAS - EXISTENCIA:' AS '';
SELECT COUNT(*) AS 'Tabla comunicacion_plantillas existe?' FROM information_schema.tables 
WHERE table_schema = 'gym_db1' AND table_name = 'comunicacion_plantillas';

-- ===== VERIFICAR SI EXISTE TABLA COMUNICACION_HISTORIAL =====
SELECT 'TABLA COMUNICACION_HISTORIAL - EXISTENCIA:' AS '';
SELECT COUNT(*) AS 'Tabla comunicacion_historial existe?' FROM information_schema.tables 
WHERE table_schema = 'gym_db1' AND table_name = 'comunicacion_historial';

-- ===== VERIFICAR SI EXISTE TABLA MANTENIMIENTO_PROGRAMADO =====
SELECT 'TABLA MANTENIMIENTO_PROGRAMADO - EXISTENCIA:' AS '';
SELECT COUNT(*) AS 'Tabla mantenimiento_programado existe?' FROM information_schema.tables 
WHERE table_schema = 'gym_db1' AND table_name = 'mantenimiento_programado';

-- ===== VERIFICAR SI EXISTE TABLA MANTENIMIENTO_HISTORIAL =====
SELECT 'TABLA MANTENIMIENTO_HISTORIAL - EXISTENCIA:' AS '';
SELECT COUNT(*) AS 'Tabla mantenimiento_historial existe?' FROM information_schema.tables 
WHERE table_schema = 'gym_db1' AND table_name = 'mantenimiento_historial';

-- ===== RESUMEN DE TODAS LAS TABLAS =====
SELECT 'RESUMEN - TODAS LAS TABLAS EN gym_db1:' AS '';
SELECT table_name AS 'Nombre de Tabla', 
       table_rows AS 'Filas Aproximadas',
       ROUND(((data_length + index_length) / 1024 / 1024), 2) AS 'Tamaño (MB)'
FROM information_schema.tables 
WHERE table_schema = 'gym_db1'
ORDER BY table_name;
