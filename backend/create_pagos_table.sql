-- Verificar y crear tabla pagos en gym_db1
USE gym_db1;

-- Crear tabla pagos si no existe
CREATE TABLE IF NOT EXISTS pagos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    socio_id INT NOT NULL,
    monto DECIMAL(10, 2) NOT NULL,
    concepto VARCHAR(255) NOT NULL,
    fecha_pago DATETIME DEFAULT CURRENT_TIMESTAMP,
    metodo_pago ENUM('Efectivo', 'Tarjeta', 'Transferencia') NOT NULL,
    estado ENUM('Pendiente', 'Pagado', 'Rechazado') DEFAULT 'Pagado',
    comprobante VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (socio_id) REFERENCES socios(id) ON DELETE CASCADE,
    INDEX idx_socio (socio_id),
    INDEX idx_fecha (fecha_pago)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Verificar que se creó
SHOW TABLES LIKE 'pagos';
SELECT 'Tabla pagos creada/verificada exitosamente' AS resultado;
