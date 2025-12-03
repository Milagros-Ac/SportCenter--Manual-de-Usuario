-- Agregar columna concepto a la tabla pagos (MySQL compatible)
USE gym_db1;

-- Intentar agregar la columna concepto
-- Si ya existe, dará un error que puedes ignorar
ALTER TABLE pagos 
ADD COLUMN concepto VARCHAR(255) NOT NULL AFTER monto;

-- Verificar la estructura de la tabla
DESCRIBE pagos;
