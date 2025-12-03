-- Maintenance Module - Database Migration
USE gym_db1;

-- Tabla para mantenimiento programado
CREATE TABLE IF NOT EXISTS mantenimiento_programado (
    id INT AUTO_INCREMENT PRIMARY KEY,
    equipo_id INT NOT NULL,
    fecha_programada DATE NOT NULL,
    tipo ENUM('preventivo', 'correctivo', 'inspeccion') NOT NULL,
    estado ENUM('pendiente', 'completado', 'cancelado') DEFAULT 'pendiente',
    notas TEXT,
    prioridad ENUM('baja', 'media', 'alta') DEFAULT 'media',
    FOREIGN KEY (equipo_id) REFERENCES equipamiento(id) ON DELETE CASCADE
);

-- Tabla para historial de mantenimiento
CREATE TABLE IF NOT EXISTS mantenimiento_historial (
    id INT AUTO_INCREMENT PRIMARY KEY,
    equipo_id INT NOT NULL,
    fecha_realizada DATE NOT NULL,
    costo DECIMAL(10, 2) DEFAULT 0.00,
    tecnico VARCHAR(100),
    detalle TEXT,
    tipo ENUM('preventivo', 'correctivo', 'inspeccion') NOT NULL,
    FOREIGN KEY (equipo_id) REFERENCES equipamiento(id) ON DELETE CASCADE
);
