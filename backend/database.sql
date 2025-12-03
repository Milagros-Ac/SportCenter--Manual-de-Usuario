CREATE DATABASE IF NOT EXISTS gym_db1;
USE gym_db1;

DROP TABLE IF EXISTS socios;
CREATE TABLE socios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    dni VARCHAR(20) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    fecha_alta DATETIME DEFAULT CURRENT_TIMESTAMP
);

DROP TABLE IF EXISTS staff;
CREATE TABLE staff (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    rol VARCHAR(50) DEFAULT 'staff'
);

-- Insertar un usuario staff de prueba (password: admin123)
-- Nota: En producción las contraseñas deben estar hasheadas. Aquí se usa texto plano para simplificar el ejemplo inicial, 
-- pero se recomienda implementar bcrypt en el controlador.
INSERT INTO staff (email, password, nombre, rol) VALUES 
('admin@fitnesspro.com', 'admin123', 'Administrador', 'admin')
ON DUPLICATE KEY UPDATE email=email;

DROP TABLE IF EXISTS clases;
CREATE TABLE clases (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    horario VARCHAR(100) NOT NULL,
    dias VARCHAR(100) NOT NULL,
    profesor VARCHAR(100) NOT NULL,
    cupo_maximo INT NOT NULL,
    cupo_actual INT DEFAULT 0
);

DROP TABLE IF EXISTS equipamiento;
CREATE TABLE equipamiento (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    estado ENUM('operativo', 'mantenimiento', 'fuera_servicio') DEFAULT 'operativo',
    ultimo_mantenimiento DATE
);

DROP TABLE IF EXISTS membresias;
CREATE TABLE membresias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tipo VARCHAR(50) UNIQUE NOT NULL,
    precio DECIMAL(10, 2) NOT NULL,
    duracion_dias INT NOT NULL
);

INSERT INTO membresias (tipo, precio, duracion_dias) VALUES
('Premium', 5000.00, 30),
('Básica', 3000.00, 30),

ON DUPLICATE KEY UPDATE precio=precio;

DROP TABLE IF EXISTS configuracion;
CREATE TABLE configuracion (
    clave VARCHAR(50) PRIMARY KEY,
    valor TEXT
);

INSERT INTO configuracion (clave, valor) VALUES
('api_key_pagos', 'sk_test_123456'),
('api_key_email', 'key_email_provider_789')
ON DUPLICATE KEY UPDATE valor=valor;
