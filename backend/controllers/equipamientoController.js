const db = require('../config/config');

const getAllEquipamiento = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM equipamiento');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const createEquipamiento = async (req, res) => {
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
        res.status(500).json({ message: error.message });
    }
};

const updateEquipamiento = async (req, res) => {
    const { id } = req.params;
    const { nombre, categoria, estado, cantidad, ubicacion, fecha_adquisicion, ultimo_mantenimiento, proximo_mantenimiento } = req.body;
    try {
        const [result] = await db.query(
            'UPDATE equipamiento SET nombre=?, categoria=?, estado=?, cantidad=?, ubicacion=?, fecha_adquisicion=?, ultimo_mantenimiento=?, proximo_mantenimiento=? WHERE id=?',
            [nombre, categoria, estado, cantidad, ubicacion, fecha_adquisicion, ultimo_mantenimiento, proximo_mantenimiento, id]
        );
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Equipo no encontrado' });
        res.json({ message: 'Equipo actualizado exitosamente' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const deleteEquipamiento = async (req, res) => {
    const { id } = req.params;
    try {
        const [result] = await db.query('DELETE FROM equipamiento WHERE id = ?', [id]);
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Equipo no encontrado' });
        res.json({ message: 'Equipo eliminado exitosamente' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateStatus = async (req, res) => {
    const { id } = req.params;
    const { estado } = req.body;
    try {
        await db.query('UPDATE equipamiento SET estado = ? WHERE id = ?', [estado, id]);
        res.json({ message: 'Estado actualizado' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// === MANTENIMIENTO ===

const scheduleMaintenance = async (req, res) => {
    const { equipo_id, fecha_programada, tipo, notas, prioridad } = req.body;
    try {
        const [result] = await db.query(
            'INSERT INTO mantenimiento_programado (equipo_id, fecha_programada, tipo, notas, prioridad) VALUES (?, ?, ?, ?, ?)',
            [equipo_id, fecha_programada, tipo, notas, prioridad || 'media']
        );
        res.status(201).json({ id: result.insertId, message: 'Mantenimiento programado' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getScheduledMaintenance = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT m.*, e.nombre as equipo_nombre 
            FROM mantenimiento_programado m
            JOIN equipamiento e ON m.equipo_id = e.id
            WHERE m.estado = 'pendiente'
            ORDER BY m.fecha_programada ASC
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const completeMaintenance = async (req, res) => {
    const { id, equipo_id, costo, tecnico, detalle, tipo } = req.body;

    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        // 1. Marcar programado como completado (si existe ID de programado)
        if (id) {
            await connection.query('UPDATE mantenimiento_programado SET estado = "completado" WHERE id = ?', [id]);
        }

        // 2. Insertar en historial
        await connection.query(
            'INSERT INTO mantenimiento_historial (equipo_id, fecha_realizada, costo, tecnico, detalle, tipo) VALUES (?, CURDATE(), ?, ?, ?, ?)',
            [equipo_id, costo, tecnico, detalle, tipo]
        );

        // 3. Actualizar equipo
        await connection.query(
            'UPDATE equipamiento SET ultimo_mantenimiento = CURDATE(), estado = "operativo" WHERE id = ?',
            [equipo_id]
        );

        await connection.commit();
        res.json({ message: 'Mantenimiento completado y registrado' });
    } catch (error) {
        await connection.rollback();
        res.status(500).json({ message: error.message });
    } finally {
        connection.release();
    }
};

const getMaintenanceAlerts = async (req, res) => {
    try {
        // Tareas vencidas o para los próximos 7 días
        const [rows] = await db.query(`
            SELECT m.*, e.nombre as equipo_nombre
            FROM mantenimiento_programado m
            JOIN equipamiento e ON m.equipo_id = e.id
            WHERE m.estado = 'pendiente' 
            AND m.fecha_programada <= DATE_ADD(CURDATE(), INTERVAL 7 DAY)
            ORDER BY m.fecha_programada ASC
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getCostAnalysis = async (req, res) => {
    try {
        // Costos por mes (últimos 6 meses)
        const [rows] = await db.query(`
            SELECT 
                DATE_FORMAT(fecha_realizada, '%Y-%m') as mes,
                SUM(costo) as total_costo,
                COUNT(*) as cantidad_mantenimientos
            FROM mantenimiento_historial
            WHERE fecha_realizada >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
            GROUP BY mes
            ORDER BY mes DESC
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getEquipmentHistory = async (req, res) => {
    const { id } = req.params;
    try {
        const [rows] = await db.query(
            'SELECT * FROM mantenimiento_historial WHERE equipo_id = ? ORDER BY fecha_realizada DESC',
            [id]
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getAllEquipamiento,
    createEquipamiento,
    updateEquipamiento,
    deleteEquipamiento,
    updateStatus,
    scheduleMaintenance,
    getScheduledMaintenance,
    completeMaintenance,
    getMaintenanceAlerts,
    getCostAnalysis,
    getEquipmentHistory
};
