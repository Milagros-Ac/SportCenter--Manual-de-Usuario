-- Agregar sistema de asistencia para staff
USE gym_db1;

-- 1. Agregar campo estado a la tabla staff (si no existe)
-- Usamos un procedimiento para evitar errores si la columna ya existe
DELIMITER $$

CREATE PROCEDURE AddEstadoColumn()
BEGIN
    DECLARE CONTINUE HANDLER FOR SQLSTATE '42S21' BEGIN END;
    ALTER TABLE staff ADD COLUMN estado ENUM('activo', 'inactivo') DEFAULT 'activo' AFTER rol;
END$$

DELIMITER ;

CALL AddEstadoColumn();
DROP PROCEDURE AddEstadoColumn;

-- 2. Crear tabla de asistencia del staff
CREATE TABLE IF NOT EXISTS staff_attendance (
    id INT PRIMARY KEY AUTO_INCREMENT,
    staff_id INT NOT NULL,
    fecha DATE NOT NULL,
    hora_entrada TIME NOT NULL,
    hora_salida TIME DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (staff_id) REFERENCES staff(id) ON DELETE CASCADE,
    INDEX idx_staff_fecha (staff_id, fecha),
    INDEX idx_fecha (fecha)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Verificar estructura
DESCRIBE staff;
DESCRIBE staff_attendance;

SELECT 'Sistema de asistencia de staff creado exitosamente' AS resultado;
