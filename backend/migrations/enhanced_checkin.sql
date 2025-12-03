-- Enhanced Check-in System - Database Migration
-- Adds QR code support for members

USE gym_db1;

-- Add QR code column to socios table
-- Si la columna qr_code ya existe, deja esta línea comentada:
-- ALTER TABLE socios ADD COLUMN qr_code VARCHAR(255) UNIQUE;

-- Verify that visitas table exists with the correct unified structure
-- Esta tabla ya fue creada en member_management.sql
-- Si necesitas recrearla, ejecuta esto:

/*
DROP TABLE IF EXISTS visitas;
CREATE TABLE visitas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    socio_id INT NOT NULL,
    fecha_hora DATETIME DEFAULT CURRENT_TIMESTAMP,
    tipo ENUM('entrada', 'salida') DEFAULT 'entrada',
    FOREIGN KEY (socio_id) REFERENCES socios(id) ON DELETE CASCADE
);

CREATE INDEX idx_socio_visita ON visitas(socio_id);
CREATE INDEX idx_fecha_visita ON visitas(fecha_hora);
*/
