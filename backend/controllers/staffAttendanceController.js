const db = require('../config/config');

// Registrar entrada del staff
const checkIn = async (req, res) => {
    const { staff_id } = req.body;

    try {
        const hoy = new Date().toISOString().split('T')[0]; // Fecha de hoy
        const ahora = new Date().toTimeString().split(' ')[0]; // Hora actual

        // Verificar si ya registró entrada hoy
        const [existing] = await db.query(
            'SELECT * FROM staff_attendance WHERE staff_id = ? AND fecha = ? AND hora_salida IS NULL',
            [staff_id, hoy]
        );

        if (existing.length > 0) {
            return res.status(400).json({ message: 'Ya registraste tu entrada hoy' });
        }

        // Registrar entrada
        const [result] = await db.query(
            'INSERT INTO staff_attendance (staff_id, fecha, hora_entrada) VALUES (?, ?, ?)',
            [staff_id, hoy, ahora]
        );

        res.status(201).json({
            message: 'Entrada registrada exitosamente',
            id: result.insertId,
            hora_entrada: ahora
        });
    } catch (error) {
        console.error('Error al registrar entrada:', error);
        res.status(500).json({ message: error.message });
    }
};

// Registrar salida del staff
const checkOut = async (req, res) => {
    const { staff_id } = req.body;

    try {
        const hoy = new Date().toISOString().split('T')[0];
        const ahora = new Date().toTimeString().split(' ')[0];

        // Buscar entrada sin salida
        const [attendance] = await db.query(
            'SELECT * FROM staff_attendance WHERE staff_id = ? AND fecha = ? AND hora_salida IS NULL',
            [staff_id, hoy]
        );

        if (attendance.length === 0) {
            return res.status(400).json({ message: 'No hay entrada registrada para hoy' });
        }

        // Registrar salida
        await db.query(
            'UPDATE staff_attendance SET hora_salida = ? WHERE id = ?',
            [ahora, attendance[0].id]
        );

        res.json({
            message: 'Salida registrada exitosamente',
            hora_salida: ahora
        });
    } catch (error) {
        console.error('Error al registrar salida:', error);
        res.status(500).json({ message: error.message });
    }
};

// Obtener asistencia de un staff
const getAttendanceByStaff = async (req, res) => {
    const { id } = req.params;

    try {
        const [rows] = await db.query(
            'SELECT * FROM staff_attendance WHERE staff_id = ? ORDER BY fecha DESC, hora_entrada DESC LIMIT 30',
            [id]
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Obtener última asistencia de cada staff (para mostrar en la tabla)
const getLatestAttendance = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT sa.*, s.nombre, s.email, s.rol, s.estado
            FROM staff_attendance sa
            INNER JOIN (
                SELECT staff_id, MAX(id) as max_id
                FROM staff_attendance
                GROUP BY staff_id
            ) latest ON sa.id = latest.max_id
            INNER JOIN staff s ON sa.staff_id = s.id
            ORDER BY sa.fecha DESC, sa.hora_entrada DESC
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    checkIn,
    checkOut,
    getAttendanceByStaff,
    getLatestAttendance
};
