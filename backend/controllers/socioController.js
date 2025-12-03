const mysql = require('mysql2/promise');
const config = require('../config/config');

// Create a pool instance if not already exported properly, 
// but usually we want to reuse the one from config if possible. 
// However, config.js in this project exports 'pool' directly? 
// Let's check config.js again to be sure how to import it.
// Looking at previous file views, config.js does NOT export 'pool'. 
// It creates it but doesn't export it in the snippet I saw?
// Wait, I saw config.js lines 1-15. It defined `const pool = ...` but I didn't see `module.exports = pool;`.
// I should verify config.js exports before writing this file to avoid errors.
// Actually, I'll just use the standard pattern here assuming I can fix config.js if needed, 
// or I'll just create a new pool here if I have to, but reusing is better.
// Let's assume standard `module.exports = pool` in config.js for now, or I'll check it quickly.

// Actually, to be safe and fast, I will check config.js first.
// But I can't do that and write in the same turn if I want to use the result.
// I'll write the controller assuming `require('../config/config')` returns the pool. 
// If config.js doesn't export it, I'll fix config.js in the next step.

const pool = require('../config/config');

exports.getAllSocios = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT id, nombre, apellido, dni, email, telefono, estado, fecha_alta FROM socios');
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al obtener socios' });
    }
};

exports.getSocioByDni = async (req, res) => {
    try {
        const { dni } = req.params;
        const [rows] = await pool.query('SELECT * FROM socios WHERE dni = ?', [dni]);

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Socio no encontrado' });
        }

        res.json(rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al buscar socio' });
    }
};

exports.createSocio = async (req, res) => {
    try {
        const { nombre, apellido, dni, email, password } = req.body;
        // Basic validation
        if (!nombre || !dni || !email) {
            return res.status(400).json({ message: 'Faltan datos obligatorios' });
        }

        // Check if exists
        const [existing] = await pool.query('SELECT * FROM socios WHERE dni = ? OR email = ?', [dni, email]);
        if (existing.length > 0) {
            return res.status(409).json({ message: 'El socio ya existe (DNI o Email duplicado)' });
        }

        // Insert (using plain text password as per current project state, though hashing is recommended)
        // If password is not provided (e.g. staff registering someone), generate a default or handle it.
        // For now, let's assume password is provided or set a default.
        const pwd = password || dni; // Default password = DNI if not specified

        const [result] = await pool.query(
            'INSERT INTO socios (nombre, apellido, dni, email, password) VALUES (?, ?, ?, ?, ?)',
            [nombre, apellido || '', dni, email, pwd]
        );

        res.status(201).json({ message: 'Socio registrado exitosamente', id: result.insertId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al crear socio' });
    }
};

// === UPDATE SOCIO ===
exports.updateSocio = async (req, res) => {
    const { id } = req.params;
    const { nombre, apellido, telefono, direccion, fecha_nacimiento,
        estado, tipo_membresia, fecha_vencimiento, notas, email } = req.body;

    try {
        await pool.query(
            `UPDATE socios SET nombre = ?, apellido = ?, telefono = ?, 
             direccion = ?, fecha_nacimiento = ?, estado = ?, 
             tipo_membresia = ?, fecha_vencimiento = ?, notas = ?, email = ? 
             WHERE id = ?`,
            [nombre, apellido, telefono, direccion, fecha_nacimiento,
                estado, tipo_membresia, fecha_vencimiento, notas, email, id]
        );
        res.json({ message: 'Socio actualizado exitosamente' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al actualizar socio' });
    }
};

// === DELETE SOCIO ===
exports.deleteSocio = async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('DELETE FROM socios WHERE id = ?', [id]);
        res.json({ message: 'Socio eliminado exitosamente' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al eliminar socio' });
    }
};

// === GET PAGOS BY SOCIO ===
exports.getPagosBySocio = async (req, res) => {
    const { id } = req.params;
    try {
        const [pagos] = await pool.query(
            `SELECT p.*, s.nombre as staff_nombre 
             FROM pagos p 
             LEFT JOIN staff s ON p.staff_id = s.id 
             WHERE p.socio_id = ? 
             ORDER BY p.fecha_pago DESC`,
            [id]
        );
        res.json(pagos);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al obtener pagos' });
    }
};

// === CREATE PAGO ===
exports.createPago = async (req, res) => {
    const { socio_id, monto, metodo_pago, tipo_membresia,
        periodo_inicio, periodo_fin, staff_id, notas } = req.body;

    try {
        // Insert payment
        await pool.query(
            `INSERT INTO pagos (socio_id, monto, metodo_pago, tipo_membresia, 
             periodo_inicio, periodo_fin, staff_id, notas) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [socio_id, monto, metodo_pago, tipo_membresia,
                periodo_inicio, periodo_fin, staff_id, notas]
        );

        // Update member status and expiration
        await pool.query(
            `UPDATE socios SET estado = 'activo', tipo_membresia = ?, 
             fecha_vencimiento = ? WHERE id = ?`,
            [tipo_membresia, periodo_fin, socio_id]
        );

        res.json({ message: 'Pago registrado exitosamente' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al registrar pago' });
    }
};

// === SEARCH SOCIOS ===
exports.searchSocios = async (req, res) => {
    const { query, estado, tipo_membresia, vencimiento } = req.query;

    let sql = 'SELECT * FROM socios WHERE 1=1';
    const params = [];

    if (query) {
        sql += ' AND (nombre LIKE ? OR apellido LIKE ? OR dni LIKE ?)';
        params.push(`%${query}%`, `%${query}%`, `%${query}%`);
    }

    if (estado) {
        sql += ' AND estado = ?';
        params.push(estado);
    }

    if (tipo_membresia) {
        sql += ' AND tipo_membresia = ?';
        params.push(tipo_membresia);
    }

    if (vencimiento === 'vencido') {
        sql += ' AND fecha_vencimiento < CURDATE()';
    } else if (vencimiento === 'por_vencer') {
        sql += ' AND fecha_vencimiento BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 7 DAY)';
    }

    try {
        const [socios] = await pool.query(sql, params);
        res.json(socios);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error en búsqueda' });
    }
};

// === GET ALL PAGOS ===
exports.getAllPagos = async (req, res) => {
    try {
        const [pagos] = await pool.query(
            `SELECT p.*, s.nombre as socio_nombre, s.apellido as socio_apellido,
             st.nombre as staff_nombre
             FROM pagos p
             JOIN socios s ON p.socio_id = s.id
             LEFT JOIN staff st ON p.staff_id = st.id
             ORDER BY p.fecha_pago DESC`
        );
        res.json(pagos);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al obtener pagos' });
    }
};

// === REGISTER VISIT (CHECK-IN) ===
exports.registerVisit = async (req, res) => {
    const { socio_id, tipo } = req.body;
    try {
        await pool.query(
            'INSERT INTO visitas (socio_id, tipo) VALUES (?, ?)',
            [socio_id, tipo || 'entrada']
        );
        res.json({ message: 'Visita registrada' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al registrar visita' });
    }
};

// === GET VISITAS BY SOCIO ===
exports.getVisitasBySocio = async (req, res) => {
    const { id } = req.params;
    try {
        const [visitas] = await pool.query(
            'SELECT * FROM visitas WHERE socio_id = ? ORDER BY fecha_hora DESC LIMIT 50',
            [id]
        );
        res.json(visitas);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al obtener visitas' });
    }
};

// === ENHANCED CHECK-IN SYSTEM ===

const QRCode = require('qrcode');

// Generate QR code for member
exports.generateQRCode = async (req, res) => {
    const { id } = req.params;

    try {
        const [socio] = await pool.query('SELECT * FROM socios WHERE id = ?', [id]);

        if (!socio || socio.length === 0) {
            return res.status(404).json({ message: 'Socio no encontrado' });
        }

        // Generate unique QR data
        const qrData = `GYM-${id}-${Date.now()}`;

        // Generate QR code as data URL
        const qrCodeUrl = await QRCode.toDataURL(qrData);

        // Save QR code reference to database
        await pool.query('UPDATE socios SET qr_code = ? WHERE id = ?', [qrData, id]);

        res.json({ qr_code: qrData, qr_image: qrCodeUrl });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

// Validate QR and check-in
exports.checkInWithQR = async (req, res) => {
    const { qr_code } = req.body;

    try {
        // Find member by QR code
        const [socio] = await pool.query(
            'SELECT * FROM socios WHERE qr_code = ?',
            [qr_code]
        );

        if (!socio || socio.length === 0) {
            return res.status(404).json({ message: 'QR inválido', access: false });
        }

        const member = socio[0];

        // Check membership status
        if (member.estado !== 'activo') {
            return res.status(403).json({
                message: 'Membresía inactiva',
                access: false,
                reason: 'Estado: ' + member.estado
            });
        }

        // Check expiration date
        if (member.fecha_vencimiento) {
            const today = new Date();
            const vencimiento = new Date(member.fecha_vencimiento);

            if (vencimiento < today) {
                return res.status(403).json({
                    message: 'Membresía vencida',
                    access: false,
                    reason: 'Vencido el: ' + vencimiento.toLocaleDateString('es-AR')
                });
            }
        }

        // Register visit
        await pool.query(
            `INSERT INTO visitas (socio_id, fecha, hora, tipo_acceso) 
             VALUES (?, CURDATE(), CURTIME(), 'qr')`,
            [member.id]
        );

        res.json({
            message: 'Acceso concedido',
            access: true,
            member: {
                id: member.id,
                nombre: member.nombre,
                apellido: member.apellido,
                tipo_membresia: member.tipo_membresia,
                fecha_vencimiento: member.fecha_vencimiento
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

// Get visit history for a member
exports.getVisitHistory = async (req, res) => {
    const { socio_id } = req.params;
    const { limit = 50 } = req.query;

    try {
        const [visits] = await pool.query(
            `SELECT * FROM visitas 
             WHERE socio_id = ? 
             ORDER BY fecha DESC, hora DESC 
             LIMIT ?`,
            [socio_id, parseInt(limit)]
        );
        res.json(visits);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

// Get visit statistics
exports.getVisitStats = async (req, res) => {
    const { socio_id } = req.params;

    try {
        // Total visits
        const [total] = await pool.query(
            'SELECT COUNT(*) as total FROM visitas WHERE socio_id = ?',
            [socio_id]
        );

        // Visits this month
        const [thisMonth] = await pool.query(
            `SELECT COUNT(*) as total FROM visitas 
             WHERE socio_id = ? 
             AND MONTH(fecha) = MONTH(CURDATE()) 
             AND YEAR(fecha) = YEAR(CURDATE())`,
            [socio_id]
        );

        // Last visit
        const [lastVisit] = await pool.query(
            `SELECT fecha, hora FROM visitas 
             WHERE socio_id = ? 
             ORDER BY fecha DESC, hora DESC 
             LIMIT 1`,
            [socio_id]
        );

        // Visits per month (last 6 months)
        const [monthlyStats] = await pool.query(
            `SELECT DATE_FORMAT(fecha, '%Y-%m') as mes, COUNT(*) as visitas
             FROM visitas 
             WHERE socio_id = ? 
             AND fecha >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
             GROUP BY mes
             ORDER BY mes DESC`,
            [socio_id]
        );

        res.json({
            total_visitas: total[0].total,
            visitas_mes_actual: thisMonth[0].total,
            ultima_visita: lastVisit.length > 0 ? lastVisit[0] : null,
            visitas_mensuales: monthlyStats
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

// Get all recent visits (for staff dashboard)
exports.getRecentVisits = async (req, res) => {
    const { limit = 100 } = req.query;

    try {
        const [visits] = await pool.query(
            `SELECT v.*, s.nombre, s.apellido, s.tipo_membresia
             FROM visitas v
             JOIN socios s ON v.socio_id = s.id
             ORDER BY v.fecha DESC, v.hora DESC
             LIMIT ?`,
            [parseInt(limit)]
        );
        res.json(visits);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

// Generate QR Code for member access
exports.generateQR = async (req, res) => {
    const QRCode = require('qrcode');

    try {
        // Get socio ID from JWT token (assuming middleware sets req.user)
        // For now, we'll get it from query param or use a default approach
        const socioId = req.user?.id || req.query.socioId;

        if (!socioId) {
            return res.status(400).json({ message: 'ID de socio no proporcionado' });
        }

        // Verify socio exists
        const [rows] = await pool.query('SELECT id, nombre, apellido FROM socios WHERE id = ?', [socioId]);

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Socio no encontrado' });
        }

        const socio = rows[0];
        const timestamp = Date.now();

        // Generate QR code data
        const qrData = `GYM-${socioId}-${timestamp}`;

        // Generate QR code as base64 image
        const qrImage = await QRCode.toDataURL(qrData, {
            errorCorrectionLevel: 'H',
            type: 'image/png',
            width: 300,
            margin: 1,
            color: {
                dark: '#000000',  // Black dots
                light: '#FFFFFF'  // White background
            }
        });

        res.json({
            qrImage: qrImage,
            qrData: qrData,
            socio: {
                id: socio.id,
                nombre: socio.nombre,
                apellido: socio.apellido
            },
            generatedAt: new Date(timestamp).toISOString()
        });

    } catch (error) {
        console.error('Error generating QR:', error);
        res.status(500).json({ message: 'Error al generar código QR' });
    }
};

// Get authenticated socio profile
exports.getSocioProfile = async (req, res) => {
    try {
        const socioId = req.user.id; // From auth middleware

        const [rows] = await pool.query(
            'SELECT id, nombre, apellido, dni, email, telefono, tipo_membresia as membresia, estado, fecha_alta FROM socios WHERE id = ?',
            [socioId]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Socio no encontrado' });
        }

        res.json(rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al obtener perfil' });
    }
};

// Update authenticated socio profile
exports.updateMyProfile = async (req, res) => {
    const socioId = req.user.id;
    const { email, telefono, password } = req.body;

    try {
        // Build query dynamically based on provided fields
        let fields = [];
        let params = [];

        if (email) {
            fields.push('email = ?');
            params.push(email);
        }
        if (telefono) {
            fields.push('telefono = ?');
            params.push(telefono);
        }
        if (password) {
            fields.push('password = ?');
            params.push(password);
        }

        if (fields.length === 0) {
            return res.status(400).json({ message: 'No se proporcionaron datos para actualizar' });
        }

        params.push(socioId);

        const sql = `UPDATE socios SET ${fields.join(', ')} WHERE id = ?`;

        await pool.query(sql, params);

        res.json({ message: 'Perfil actualizado exitosamente' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al actualizar perfil' });
    }
};
