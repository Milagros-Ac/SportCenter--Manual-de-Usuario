-- Class Management System - Database Migration
-- Creates tables for class enrollment and attendance tracking

USE gym_db1;

-- Create inscripciones (enrollments) table
DROP TABLE IF EXISTS asistencias;
DROP TABLE IF EXISTS inscripciones;

CREATE TABLE inscripciones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    socio_id INT NOT NULL,
    clase_id INT NOT NULL,
    fecha_inscripcion DATETIME DEFAULT CURRENT_TIMESTAMP,
    estado ENUM('activo', 'cancelado') DEFAULT 'activo',
    FOREIGN KEY (socio_id) REFERENCES socios(id) ON DELETE CASCADE,
    FOREIGN KEY (clase_id) REFERENCES clases(id) ON DELETE CASCADE,
    UNIQUE KEY unique_enrollment (socio_id, clase_id, estado)
);

CREATE INDEX idx_socio_inscripcion ON inscripciones(socio_id);
CREATE INDEX idx_clase_inscripcion ON inscripciones(clase_id);
CREATE INDEX idx_estado_inscripcion ON inscripciones(estado);

-- Create asistencias (attendance) table
CREATE TABLE asistencias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    inscripcion_id INT NOT NULL,
    socio_id INT NOT NULL,
    clase_id INT NOT NULL,
    fecha DATE NOT NULL,
    presente BOOLEAN DEFAULT FALSE,
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (inscripcion_id) REFERENCES inscripciones(id) ON DELETE CASCADE,
    FOREIGN KEY (socio_id) REFERENCES socios(id) ON DELETE CASCADE,
    FOREIGN KEY (clase_id) REFERENCES clases(id) ON DELETE CASCADE,
    UNIQUE KEY unique_attendance (socio_id, clase_id, fecha)
);

CREATE INDEX idx_asistencia_fecha ON asistencias(fecha);
CREATE INDEX idx_asistencia_socio ON asistencias(socio_id);
CREATE INDEX idx_asistencia_clase ON asistencias(clase_id);

-- Update clases table to add estado and dates
-- Si estas columnas ya existen, comenta estas líneas:
-- ALTER TABLE clases ADD COLUMN estado ENUM('activa', 'cancelada', 'suspendida') DEFAULT 'activa';
-- ALTER TABLE clases ADD COLUMN fecha_inicio DATE;
-- ALTER TABLE clases ADD COLUMN fecha_fin DATE;
