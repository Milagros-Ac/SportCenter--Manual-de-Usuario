const pool = require('../config/config');

// === TEMPLATES MANAGEMENT ===

exports.getTemplates = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM comunicacion_plantillas ORDER BY fecha_creacion DESC');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.createTemplate = async (req, res) => {
    const { nombre, contenido, canal } = req.body;
    try {
        const [result] = await pool.query(
            'INSERT INTO comunicacion_plantillas (nombre, contenido, canal) VALUES (?, ?, ?)',
            [nombre, contenido, canal || 'whatsapp']
        );
        res.status(201).json({ id: result.insertId, nombre, contenido, canal });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateTemplate = async (req, res) => {
    const { id } = req.params;
    const { nombre, contenido, canal } = req.body;
    try {
        await pool.query(
            'UPDATE comunicacion_plantillas SET nombre = ?, contenido = ?, canal = ? WHERE id = ?',
            [nombre, contenido, canal, id]
        );
        res.json({ message: 'Plantilla actualizada' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.deleteTemplate = async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('DELETE FROM comunicacion_plantillas WHERE id = ?', [id]);
        res.json({ message: 'Plantilla eliminada' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// === MESSAGING & HISTORY ===

exports.sendMessage = async (req, res) => {
    const { socio_id, mensaje, canal, fecha_programada } = req.body;

    // Si es un array de socios (envío masivo), iteramos
    const socios = Array.isArray(socio_id) ? socio_id : [socio_id];

    try {
        const results = [];

        for (const id of socios) {
            // 1. Obtener datos del socio para personalizar (opcional) y obtener teléfono
            const [socioRows] = await pool.query('SELECT * FROM socios WHERE id = ?', [id]);
            if (socioRows.length === 0) continue;

            const socio = socioRows[0];

            // 2. Registrar en historial
            const estado = fecha_programada ? 'programado' : 'enviado';
            const [histResult] = await pool.query(
                'INSERT INTO comunicacion_historial (socio_id, canal, mensaje, estado, fecha_envio) VALUES (?, ?, ?, ?, ?)',
                [id, canal || 'whatsapp', mensaje, estado, fecha_programada || new Date()]
            );

            // 3. Preparar respuesta para frontend (para abrir WA)
            results.push({
                socio_id: id,
                nombre: `${socio.nombre} ${socio.apellido}`,
                telefono: socio.telefono, // Asumimos que existe columna telefono, si no, usar email o dummy
                mensaje_personalizado: mensaje, // Aquí se podrían reemplazar variables
                historial_id: histResult.insertId,
                link_wa: canal === 'whatsapp' ? `https://wa.me/${socio.telefono}?text=${encodeURIComponent(mensaje)}` : null
            });
        }

        res.json({
            message: 'Mensajes registrados',
            results: results
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getHistory = async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT h.*, s.nombre, s.apellido 
            FROM comunicacion_historial h
            JOIN socios s ON h.socio_id = s.id
            ORDER BY h.fecha_envio DESC
            LIMIT 100
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getMemberHistory = async (req, res) => {
    const { socioId } = req.params;
    try {
        const [rows] = await pool.query(`
            SELECT * FROM comunicacion_historial 
            WHERE socio_id = ? 
            ORDER BY fecha_envio DESC
        `, [socioId]);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// === STAFF DASHBOARD CRM ===

exports.sendCRMMessage = async (req, res) => {
    const { canal, destinatarios, mensaje, staff_id } = req.body;

    try {
        const [result] = await pool.query(
            'INSERT INTO crm_messages (canal, destinatarios, mensaje, staff_id, estado) VALUES (?, ?, ?, ?, ?)',
            [canal, destinatarios, mensaje, staff_id || null, 'enviado']
        );

        res.status(201).json({
            message: 'Mensaje registrado exitosamente',
            id: result.insertId
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getCRMMessages = async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT cm.*, s.nombre as staff_nombre
            FROM crm_messages cm
            LEFT JOIN staff s ON cm.staff_id = s.id
            ORDER BY cm.fecha_envio DESC
            LIMIT 50
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
