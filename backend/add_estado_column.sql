USE gym_db1;

ALTER TABLE pagos 
ADD COLUMN estado ENUM('Pendiente', 'Pagado', 'Rechazado') DEFAULT 'Pagado' AFTER metodo_pago;

DESCRIBE pagos;
