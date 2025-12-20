
USE gym_db1;


CREATE TABLE IF NOT EXISTS comunicacion_plantillas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    contenido TEXT NOT NULL,
    canal ENUM('whatsapp', 'email', 'sms') DEFAULT 'whatsapp',
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE IF NOT EXISTS comunicacion_historial (
    id INT AUTO_INCREMENT PRIMARY KEY,
    socio_id INT NOT NULL,
    canal ENUM('whatsapp', 'email', 'sms') DEFAULT 'whatsapp',
    mensaje TEXT NOT NULL,
    estado ENUM('enviado', 'programado', 'fallido', 'cancelado') DEFAULT 'enviado',
    fecha_envio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    creado_por INT,
    FOREIGN KEY (socio_id) REFERENCES socios(id) ON DELETE CASCADE
);


INSERT INTO comunicacion_plantillas (nombre, contenido, canal) VALUES 
('Bienvenida', '¡Hola! Bienvenido a Sport Center. Estamos felices de tenerte con nosotros. Tu número de socio es: ', 'whatsapp'),
('Recordatorio Pago', 'Hola, te recordamos que tu cuota vence pronto. Por favor regulariza tu situación para seguir entrenando.', 'whatsapp'),
('Feliz Cumpleaños', '¡Feliz cumpleaños! Te deseamos un gran día desde Sport Center.', 'whatsapp')
ON DUPLICATE KEY UPDATE nombre=nombre;
