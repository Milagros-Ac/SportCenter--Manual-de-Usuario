const db = require('../config/config');

// Obtener notificaciones activas
exports.getActiveNotifications = async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];

        const [notificaciones] = await db.query(
            `SELECT * FROM notificaciones 
             WHERE activo = TRUE 
             AND (fecha_expiracion IS NULL OR fecha_expiracion >= ?) 
             ORDER BY fecha_creacion DESC`,
            [today]
        );

        res.json(notificaciones);
    } catch (error) {
        console.error('Error fetching notifications:', error);
        res.status(500).json({ message: 'Error al obtener notificaciones.' });
    }
};

// Crear notificación (para uso futuro de staff)
exports.createNotification = async (req, res) => {
    const { titulo, mensaje, tipo, fecha_expiracion } = req.body;

    try {
        await db.query(
            'INSERT INTO notificaciones (titulo, mensaje, tipo, fecha_expiracion) VALUES (?, ?, ?, ?)',
            [titulo, mensaje, tipo || 'info', fecha_expiracion]
        );

        res.status(201).json({ message: 'Notificación creada exitosamente.' });
    } catch (error) {
        console.error('Error creating notification:', error);
        res.status(500).json({ message: 'Error al crear la notificación.' });
    }
};
