USE gym_db1;

-- Creación de tabla equipamiento (Esquema Final Corregido)
CREATE TABLE IF NOT EXISTS equipamiento (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100) NOT NULL,
    categoria ENUM('Cardio', 'Musculación', 'Peso Libre', 'Accesorios', 'Mantenimiento') NOT NULL,
    estado ENUM('Operativo', 'En Mantenimiento', 'Fuera de Servicio') DEFAULT 'Operativo',
    cantidad INT DEFAULT 1,
    ubicacion VARCHAR(100),
    fecha_adquisicion DATE,
    ultimo_mantenimiento DATE,
    proximo_mantenimiento DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insertar datos de prueba (solo si la tabla está vacía)
INSERT INTO equipamiento (nombre, categoria, estado, cantidad, ubicacion, fecha_adquisicion, ultimo_mantenimiento, proximo_mantenimiento) 
SELECT * FROM (SELECT 'Cinta de Correr LifeFitness', 'Cardio', 'Operativo', 5, 'Zona Cardio', '2023-01-15', '2023-10-15', '2024-04-15') AS tmp
WHERE NOT EXISTS (
    SELECT nombre FROM equipamiento WHERE nombre = 'Cinta de Correr LifeFitness'
) LIMIT 1;
