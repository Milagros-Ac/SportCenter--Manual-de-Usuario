-- Member Management Features - Database Migration
-- Run this script to add new features for member management

USE gym_db1;

-- Update socios table with new fields
-- Para MySQL < 8.0.29, debes comentar manualmente las columnas que YA EXISTEN
-- Ejecuta primero: DESCRIBE socios; para ver qué columnas ya tienes

-- Descomenta solo las líneas de columnas que NO existen en tu tabla:
-- ALTER TABLE socios ADD COLUMN telefono VARCHAR(20);
-- ALTER TABLE socios ADD COLUMN direccion VARCHAR(255);
-- ALTER TABLE socios ADD COLUMN fecha_nacimiento DATE;
-- ALTER TABLE socios ADD COLUMN foto_perfil VARCHAR(255);
-- ALTER TABLE socios ADD COLUMN estado ENUM('activo', 'inactivo', 'suspendido') DEFAULT 'activo';
-- ALTER TABLE socios ADD COLUMN tipo_membresia VARCHAR(50);
-- ALTER TABLE socios ADD COLUMN fecha_vencimiento DATE;
-- ALTER TABLE socios ADD COLUMN notas TEXT;

-- Create indexes for better search performance
-- Si estos índices ya existen, coméntalos para evitar errores
-- CREATE INDEX idx_estado ON socios(estado);
-- CREATE INDEX idx_fecha_vencimiento ON socios(fecha_vencimiento);
-- CREATE INDEX idx_tipo_membresia ON socios(tipo_membresia);

-- Create pagos table for payment history
DROP TABLE IF EXISTS pagos;
CREATE TABLE pagos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    socio_id INT NOT NULL,
    monto DECIMAL(10, 2) NOT NULL,
    fecha_pago DATETIME DEFAULT CURRENT_TIMESTAMP,
    metodo_pago ENUM('efectivo', 'tarjeta', 'transferencia') DEFAULT 'efectivo',
    tipo_membresia VARCHAR(50),
    periodo_inicio DATE,
    periodo_fin DATE,
    comprobante VARCHAR(255),
    staff_id INT,
    notas TEXT,
    FOREIGN KEY (socio_id) REFERENCES socios(id) ON DELETE CASCADE,
    FOREIGN KEY (staff_id) REFERENCES staff(id) ON DELETE SET NULL
);

-- CREATE INDEX idx_socio_pago ON pagos(socio_id);
-- CREATE INDEX idx_fecha_pago ON pagos(fecha_pago);

-- Create visitas table for check-in history
DROP TABLE IF EXISTS visitas;
CREATE TABLE visitas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    socio_id INT NOT NULL,
    fecha_hora DATETIME DEFAULT CURRENT_TIMESTAMP,
    tipo ENUM('entrada', 'salida') DEFAULT 'entrada',
    FOREIGN KEY (socio_id) REFERENCES socios(id) ON DELETE CASCADE
);

-- CREATE INDEX idx_socio_visita ON visitas(socio_id);
-- CREATE INDEX idx_fecha_visita ON visitas(fecha_hora);

-- Insert sample payment data for testing (optional - run manually if needed)
-- INSERT INTO pagos (socio_id, monto, metodo_pago, tipo_membresia, periodo_inicio, periodo_fin, staff_id)
-- VALUES (1, 3000.00, 'efectivo', 'Básica', CURDATE(), DATE_ADD(CURDATE(), INTERVAL 30 DAY), 1);


-- Update existing members with sample data
-- Versión compatible con MySQL antiguo
UPDATE socios 
SET 
    estado = 'activo',
    tipo_membresia = 'Básica',
    fecha_vencimiento = DATE_ADD(CURDATE(), INTERVAL 30 DAY)
WHERE id <= 2;
