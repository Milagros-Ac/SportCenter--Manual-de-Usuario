-- Agregar columna estado a la tabla pagos
USE gym_db1;

-- Agregar columna estado después de metodo_pago
ALTER TABLE pagos 
ADD COLUMN estado ENUM('Pendiente', 'Pagado', 'Rechazado') DEFAULT 'Pagado' AFTER metodo_pago;

-- Verificar la estructura actualizada
DESCRIBE pagos;
