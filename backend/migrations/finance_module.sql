-- Finance Module - Database Migration
-- Creates table for payments tracking

USE gym_db1;

CREATE TABLE IF NOT EXISTS pagos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    socio_id INT NOT NULL,
    monto DECIMAL(10, 2) NOT NULL,
    concepto VARCHAR(100) NOT NULL, -- Ej: "Membresía Premium - Noviembre"
    fecha_pago DATETIME DEFAULT CURRENT_TIMESTAMP,
    metodo_pago ENUM('Efectivo', 'Tarjeta', 'Transferencia', 'Otro') NOT NULL,
    estado ENUM('Pagado', 'Pendiente', 'Anulado') DEFAULT 'Pagado',
    comprobante VARCHAR(255), -- Para guardar referencia o URL del comprobante si fuera necesario
    FOREIGN KEY (socio_id) REFERENCES socios(id) ON DELETE CASCADE
);

-- Índices para búsquedas rápidas
CREATE INDEX idx_pago_socio ON pagos(socio_id);
CREATE INDEX idx_pago_fecha ON pagos(fecha_pago);
