USE gym_db1;

-- Script de corrección para la tabla equipamiento
-- Si la tabla ya existía sin las nuevas columnas, este script las agregará.

-- 1. Agregar columna categoria
-- Usamos un bloque seguro para evitar errores si ya existe, o simplemente ejecutamos el ALTER.
-- Dado que el error fue "Unknown column 'categoria'", sabemos que falta.
ALTER TABLE equipamiento ADD COLUMN categoria ENUM('Cardio', 'Musculación', 'Peso Libre', 'Accesorios', 'Mantenimiento') NOT NULL DEFAULT 'Accesorios' AFTER nombre;

-- 2. Agregar otras columnas que podrían faltar (basado en el esquema nuevo)
-- Si alguna de estas falla porque ya existe, puedes ignorar el error o comentar la línea.
ALTER TABLE equipamiento ADD COLUMN cantidad INT DEFAULT 1 AFTER estado;
ALTER TABLE equipamiento ADD COLUMN ubicacion VARCHAR(100) AFTER cantidad;
ALTER TABLE equipamiento ADD COLUMN fecha_adquisicion DATE AFTER ubicacion;
ALTER TABLE equipamiento ADD COLUMN proximo_mantenimiento DATE AFTER ultimo_mantenimiento;

-- 3. Insertar datos de prueba (ahora que las columnas existen)
INSERT INTO equipamiento (nombre, categoria, estado, cantidad, ubicacion, fecha_adquisicion, ultimo_mantenimiento, proximo_mantenimiento) VALUES
('Cinta de Correr LifeFitness', 'Cardio', 'Operativo', 5, 'Zona Cardio', '2023-01-15', '2023-10-15', '2024-04-15'),
('Banco Plano', 'Peso Libre', 'Operativo', 3, 'Zona Pesas', '2023-02-10', NULL, NULL),
('Bicicleta Estática', 'Cardio', 'En Mantenimiento', 2, 'Zona Cardio', '2023-01-20', '2023-11-01', '2023-12-01'),
('Mancuernas Set 5-30kg', 'Peso Libre', 'Operativo', 1, 'Zona Pesas', '2023-03-05', NULL, NULL);

SELECT 'Esquema de equipamiento corregido exitosamente' AS resultado;
