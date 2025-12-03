USE gym_db1;

-- Desactivar verificación de claves foráneas para permitir TRUNCATE
SET FOREIGN_KEY_CHECKS = 0;

-- Corregir la definición de la columna 'estado'
ALTER TABLE equipamiento MODIFY COLUMN estado ENUM('Operativo', 'En Mantenimiento', 'Fuera de Servicio') DEFAULT 'Operativo';

-- Asegurar 'categoria'
ALTER TABLE equipamiento MODIFY COLUMN categoria ENUM('Cardio', 'Musculación', 'Peso Libre', 'Accesorios', 'Mantenimiento') NOT NULL;

-- Limpiar tabla
TRUNCATE TABLE equipamiento;

-- Insertar datos de prueba
INSERT INTO equipamiento (nombre, categoria, estado, cantidad, ubicacion, fecha_adquisicion, ultimo_mantenimiento, proximo_mantenimiento) VALUES
('Cinta de Correr LifeFitness', 'Cardio', 'Operativo', 5, 'Zona Cardio', '2023-01-15', '2023-10-15', '2024-04-15'),
('Banco Plano', 'Peso Libre', 'Operativo', 3, 'Zona Pesas', '2023-02-10', NULL, NULL),
('Bicicleta Estática', 'Cardio', 'En Mantenimiento', 2, 'Zona Cardio', '2023-01-20', '2023-11-01', '2023-12-01'),
('Mancuernas Set 5-30kg', 'Peso Libre', 'Operativo', 1, 'Zona Pesas', '2023-03-05', NULL, NULL);

-- Reactivar verificación de claves foráneas
SET FOREIGN_KEY_CHECKS = 1;

SELECT 'Tabla equipamiento corregida y datos insertados (Forzado)' AS resultado;
