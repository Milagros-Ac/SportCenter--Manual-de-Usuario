const pool = require('../config/config');
const jwt = require('jsonwebtoken');

// Secret key para JWT (en producción, usar variable de entorno)
const JWT_SECRET = process.env.JWT_SECRET || 'gym-secret-key-2024';

// Login para Socios
exports.loginSocio = async (req, res) => {
    const { email, dni, password } = req.body;

    try {
        let query = 'SELECT * FROM socios WHERE ';
        let params = [];

        if (email) {
            query += 'email = ?';
            params.push(email);
        } else if (dni) {
            query += 'dni = ?';
            params.push(dni);
        } else {
            return res.status(400).json({ message: 'Debe proporcionar email o DNI' });
        }

        const [rows] = await pool.query(query, params);

        if (rows.length === 0) {
            return res.status(401).json({ message: 'Usuario no encontrado' });
        }

        const user = rows[0];

        // NOTA: En producción, usar bcrypt.compare(password, user.password)
        if (password !== user.password) {
            return res.status(401).json({ message: 'Contraseña incorrecta' });
        }

        // Generar JWT real
        const token = jwt.sign(
            {
                id: user.id,
                username: user.nombre,
                email: user.email,
                type: 'socio'
            },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            message: 'Login exitoso',
            token: token,
            user: {
                id: user.id,
                nombre: user.nombre,
                apellido: user.apellido,
                email: user.email
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error en el servidor' });
    }
};

// Login para Staff
exports.loginStaff = async (req, res) => {
    const { email, password } = req.body;

    try {
        const [rows] = await pool.query('SELECT * FROM staff WHERE email = ?', [email]);

        if (rows.length === 0) {
            return res.status(401).json({ message: 'Usuario staff no encontrado' });
        }

        const user = rows[0];

        if (password !== user.password) {
            return res.status(401).json({ message: 'Contraseña incorrecta' });
        }

        res.json({
            message: 'Login exitoso',
            token: 'staff-token-98765',
            user: {
                id: user.id,
                nombre: user.nombre,
                rol: user.rol,
                email: user.email
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error en el servidor' });
    }
};

// Registro de Socios
exports.registerSocio = async (req, res) => {
    const { nombre, apellido, dni, email, password } = req.body;

    if (!nombre || !apellido || !dni || !email || !password) {
        return res.status(400).json({ message: 'Todos los campos son obligatorios' });
    }

    try {
        // Verificar si ya existe
        const [existing] = await pool.query('SELECT * FROM socios WHERE email = ? OR dni = ?', [email, dni]);
        if (existing.length > 0) {
            return res.status(409).json({ message: 'El usuario ya existe (Email o DNI duplicado)' });
        }

        // Insertar nuevo usuario
        // NOTA: En producción, hashear el password antes de guardar
        const [result] = await pool.query(
            'INSERT INTO socios (nombre, apellido, dni, email, password) VALUES (?, ?, ?, ?, ?)',
            [nombre, apellido, dni, email, password]
        );

        res.status(201).json({
            message: 'Usuario registrado exitosamente',
            userId: result.insertId
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al registrar usuario' });
    }
};
