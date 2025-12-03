const db = require('../config/config');

const getAllStaff = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                s.id, 
                s.nombre, 
                s.email, 
                s.rol, 
                s.estado,
                sa.fecha as ultima_fecha,
                sa.hora_entrada as ultima_entrada,
                sa.hora_salida as ultima_salida
            FROM staff s
            LEFT JOIN (
                SELECT staff_id, fecha, hora_entrada, hora_salida
                FROM staff_attendance sa1
                WHERE id = (
                    SELECT MAX(id) 
                    FROM staff_attendance sa2 
                    WHERE sa2.staff_id = sa1.staff_id
                )
            ) sa ON s.id = sa.staff_id
            ORDER BY s.id DESC
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const createStaff = async (req, res) => {
    const { nombre, email, password, rol } = req.body;
    try {
        // En producción, hashear password aquí
        const [result] = await db.query(
            'INSERT INTO staff (nombre, email, password, rol) VALUES (?, ?, ?, ?)',
            [nombre, email, password, rol || 'staff']
        );
        res.status(201).json({ id: result.insertId, nombre, email, rol });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Eliminar staff
const deleteStaff = async (req, res) => {
    const { id } = req.params;
    try {
        const [result] = await db.query('DELETE FROM staff WHERE id = ?', [id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Staff no encontrado' });
        }
        res.json({ message: 'Staff eliminado exitosamente' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getAllStaff, createStaff, deleteStaff };
