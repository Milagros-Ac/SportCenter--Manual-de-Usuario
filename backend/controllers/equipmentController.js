const db = require('../config/db');

// Obtener todo el equipamiento
const getAllEquipment = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM equipamiento ORDER BY nombre ASC');
        res.json(rows);
    } catch (error) {
        console.error('Error al obtener equipamiento:', error);
        res.status(500).json({ message: 'Error al obtener equipamiento' });
    }
};

// Crear nuevo equipo
const createEquipment = async (req, res) => {
    const { nombre, categoria, estado, cantidad, ubicacion, fecha_adquisicion, ultimo_mantenimiento, proximo_mantenimiento } = req.body;

    try {
        const [result] = await db.query(
            'INSERT INTO equipamiento (nombre, categoria, estado, cantidad, ubicacion, fecha_adquisicion, ultimo_mantenimiento, proximo_mantenimiento) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [nombre, categoria, estado || 'Operativo', cantidad || 1, ubicacion, fecha_adquisicion, ultimo_mantenimiento, proximo_mantenimiento]
        );

        res.status(201).json({
            id: result.insertId,
            nombre, categoria, estado, cantidad, ubicacion, fecha_adquisicion, ultimo_mantenimiento, proximo_mantenimiento
        });
    } catch (error) {
        console.error('Error al crear equipo:', error);
        res.status(500).json({ message: 'Error al crear equipo' });
    }
};

// Actualizar equipo
const updateEquipment = async (req, res) => {
    const { id } = req.params;
    const { nombre, categoria, estado, cantidad, ubicacion, fecha_adquisicion, ultimo_mantenimiento, proximo_mantenimiento } = req.body;

    try {
        const [result] = await db.query(
            'UPDATE equipamiento SET nombre=?, categoria=?, estado=?, cantidad=?, ubicacion=?, fecha_adquisicion=?, ultimo_mantenimiento=?, proximo_mantenimiento=? WHERE id=?',
            [nombre, categoria, estado, cantidad, ubicacion, fecha_adquisicion, ultimo_mantenimiento, proximo_mantenimiento, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Equipo no encontrado' });
        }

        res.json({ message: 'Equipo actualizado exitosamente' });
    } catch (error) {
        console.error('Error al actualizar equipo:', error);
        res.status(500).json({ message: 'Error al actualizar equipo' });
    }
};

// Eliminar equipo
const deleteEquipment = async (req, res) => {
    const { id } = req.params;

    try {
        const [result] = await db.query('DELETE FROM equipamiento WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Equipo no encontrado' });
        }

        res.json({ message: 'Equipo eliminado exitosamente' });
    } catch (error) {
        console.error('Error al eliminar equipo:', error);
        res.status(500).json({ message: 'Error al eliminar equipo' });
    }
};

module.exports = {
    getAllEquipment,
    createEquipment,
    updateEquipment,
    deleteEquipment
};
