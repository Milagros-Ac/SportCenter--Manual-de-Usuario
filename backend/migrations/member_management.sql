

USE gym_db1;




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


DROP TABLE IF EXISTS visitas;
CREATE TABLE visitas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    socio_id INT NOT NULL,
    fecha_hora DATETIME DEFAULT CURRENT_TIMESTAMP,
    tipo ENUM('entrada', 'salida') DEFAULT 'entrada',
    FOREIGN KEY (socio_id) REFERENCES socios(id) ON DELETE CASCADE
);


UPDATE socios 
SET 
    estado = 'activo',
    tipo_membresia = 'Básica',
    fecha_vencimiento = DATE_ADD(CURDATE(), INTERVAL 30 DAY)
WHERE id <= 2;
