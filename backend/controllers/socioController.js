const mysql = require('mysql2/promise');
const config = require('../config/config');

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
        if (!nombre || !dni || !email) {
            return res.status(400).json({ message: 'Faltan datos obligatorios' });
        }

        const [existing] = await pool.query('SELECT * FROM socios WHERE dni = ? OR email = ?', [dni, email]);
        if (existing.length > 0) {
            return res.status(409).json({ message: 'El socio ya existe (DNI o Email duplicado)' });
        }

        const pwd = password || dni;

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



exports.updateSocio = async (req, res) => {
    const { id } = req.params;
    const updates = req.body;

    const allowedFields = [
        'nombre', 'apellido', 'telefono', 'direccion',
        'fecha_nacimiento', 'estado', 'tipo_membresia',
        'fecha_vencimiento', 'notas', 'email'
    ];

    try {
        let fields = [];
        let params = [];

        for (const [key, value] of Object.entries(updates)) {
            if (allowedFields.includes(key) && value !== undefined) {
                fields.push(`${key} = ?`);
                params.push(value);
            }
        }

        if (fields.length === 0) {
            return res.status(400).json({ message: 'No se proporcionaron datos válidos para actualizar' });
        }

        params.push(id);

        const sql = `UPDATE socios SET ${fields.join(', ')} WHERE id = ?`;

        await pool.query(sql, params);
        res.json({ message: 'Socio actualizado exitosamente' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al actualizar socio' });
    }
};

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


exports.createPago = async (req, res) => {
    const { socio_id, monto, metodo_pago, tipo_membresia,
        periodo_inicio, periodo_fin, staff_id, notas } = req.body;

    try {
        await pool.query(
            `INSERT INTO pagos (socio_id, monto, metodo_pago, tipo_membresia, 
             periodo_inicio, periodo_fin, staff_id, notas) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [socio_id, monto, metodo_pago, tipo_membresia,
                periodo_inicio, periodo_fin, staff_id, notas]
        );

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



const QRCode = require('qrcode');


exports.generateQRCode = async (req, res) => {
    const { id } = req.params;

    try {
        const [socio] = await pool.query('SELECT * FROM socios WHERE id = ?', [id]);

        if (!socio || socio.length === 0) {
            return res.status(404).json({ message: 'Socio no encontrado' });
        }


        const qrData = `GYM-${id}-${Date.now()}`;


        const qrCodeUrl = await QRCode.toDataURL(qrData);


        await pool.query('UPDATE socios SET qr_code = ? WHERE id = ?', [qrData, id]);

        res.json({ qr_code: qrData, qr_image: qrCodeUrl });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};


exports.checkInWithQR = async (req, res) => {
    const { qr_code, qrData } = req.body;
    const identifier = qrData || qr_code;

    if (!identifier) {
        return res.status(400).json({ message: 'Debe proporcionar un DNI o código QR', access: false });
    }

    try {

        let [socio] = await pool.query(
            'SELECT * FROM socios WHERE qr_code = ? OR dni = ?',
            [identifier, identifier]
        );

        if (!socio || socio.length === 0) {
            return res.status(404).json({ message: 'Socio no encontrado', access: false });
        }

        const member = socio[0];


        if (member.estado !== 'activo') {
            return res.status(403).json({
                message: 'Membresía inactiva',
                access: false,
                socio: {
                    nombre: member.nombre,
                    apellido: member.apellido,
                    estado: member.estado
                },
                reason: 'Estado: ' + member.estado
            });
        }


        if (member.fecha_vencimiento) {
            const today = new Date();
            const vencimiento = new Date(member.fecha_vencimiento);

            if (vencimiento < today) {
                return res.status(403).json({
                    message: 'Membresía vencida',
                    access: false,
                    socio: {
                        nombre: member.nombre,
                        apellido: member.apellido
                    },
                    reason: 'Vencido el: ' + vencimiento.toLocaleDateString('es-AR')
                });
            }
        }


        await pool.query(
            `INSERT INTO visitas (socio_id, fecha_hora, tipo) 
             VALUES (?, NOW(), 'entrada')`,
            [member.id]
        );

        res.json({
            message: 'Acceso concedido',
            access: true,
            socio: {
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


exports.getVisitStats = async (req, res) => {
    const { socio_id } = req.params;

    try {

        const [total] = await pool.query(
            'SELECT COUNT(*) as total FROM visitas WHERE socio_id = ?',
            [socio_id]
        );


        const [thisMonth] = await pool.query(
            `SELECT COUNT(*) as total FROM visitas 
             WHERE socio_id = ? 
             AND MONTH(fecha) = MONTH(CURDATE()) 
             AND YEAR(fecha) = YEAR(CURDATE())`,
            [socio_id]
        );


        const [lastVisit] = await pool.query(
            `SELECT fecha, hora FROM visitas 
             WHERE socio_id = ? 
             ORDER BY fecha DESC, hora DESC 
             LIMIT 1`,
            [socio_id]
        );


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


exports.generateQR = async (req, res) => {
    const QRCode = require('qrcode');

    try {
        const socioId = req.user?.id || req.query.socioId;

        if (!socioId) {
            return res.status(400).json({ message: 'ID de socio no proporcionado' });
        }

        const [rows] = await pool.query('SELECT id, nombre, apellido FROM socios WHERE id = ?', [socioId]);

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Socio no encontrado' });
        }

        const socio = rows[0];
        const timestamp = Date.now();


        const qrData = `GYM-${socioId}-${timestamp}`;


        const qrImage = await QRCode.toDataURL(qrData, {
            errorCorrectionLevel: 'H',
            type: 'image/png',
            width: 300,
            margin: 1,
            color: {
                dark: '#000000',
                light: '#FFFFFF'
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


exports.getSocioProfile = async (req, res) => {
    try {
        const socioId = req.user.id;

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


exports.updateMyProfile = async (req, res) => {
    const socioId = req.user.id;
    const { email, telefono, password } = req.body;

    try {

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
