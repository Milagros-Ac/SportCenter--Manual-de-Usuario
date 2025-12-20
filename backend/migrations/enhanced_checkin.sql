

USE gym_db1;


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

