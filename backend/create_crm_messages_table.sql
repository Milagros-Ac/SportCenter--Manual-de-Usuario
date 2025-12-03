-- Tabla para almacenar mensajes del CRM
CREATE TABLE IF NOT EXISTS crm_messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    canal VARCHAR(50) NOT NULL COMMENT 'email, sms, whatsapp',
    destinatarios VARCHAR(100) NOT NULL COMMENT 'todos, activos, premium, morosos',
    mensaje TEXT NOT NULL,
    staff_id INT,
    fecha_envio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    estado VARCHAR(50) DEFAULT 'enviado' COMMENT 'enviado, pendiente, error',
    FOREIGN KEY (staff_id) REFERENCES staff(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
