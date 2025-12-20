USE gym_db1;


ALTER TABLE pagos 
ADD COLUMN concepto VARCHAR(255) NOT NULL AFTER monto;

DESCRIBE pagos;
