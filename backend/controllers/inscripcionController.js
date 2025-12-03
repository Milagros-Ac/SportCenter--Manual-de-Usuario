const pool = require('../config/config');

// Enroll member in class
exports.enrollMember = async (req, res) => {
    const { socio_id, clase_id } = req.body;

    try {
        // Check class capacity
        const [clase] = await pool.query(
            'SELECT cupo_actual, cupo_maximo, estado FROM clases WHERE id = ?',
            [clase_id]
        );

        if (!clase || clase.length === 0) {
            return res.status(404).json({ message: 'Clase no encontrada' });
        }

        if (clase[0].estado !== 'activa') {
            return res.status(400).json({ message: 'La clase no está activa' });
        }

        if (clase[0].cupo_actual >= clase[0].cupo_maximo) {
            return res.status(400).json({ message: 'Cupo lleno' });
        }

        // Enroll member
        await pool.query(
            'INSERT INTO inscripciones (socio_id, clase_id) VALUES (?, ?)',
            [socio_id, clase_id]
        );

        // Update class capacity
        await pool.query(
            'UPDATE clases SET cupo_actual = cupo_actual + 1 WHERE id = ?',
            [clase_id]
        );

        res.json({ message: 'Inscripción exitosa' });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            res.status(400).json({ message: 'Ya está inscrito en esta clase' });
        } else {
            console.error(error);
            res.status(500).json({ message: error.message });
        }
    }
};

// Cancel enrollment
exports.cancelEnrollment = async (req, res) => {
    const { id } = req.params;

    try {
        // Get enrollment data and class details
        const [enrollment] = await pool.query(
            `SELECT i.socio_id, i.clase_id, i.estado, c.dias, c.horario 
             FROM inscripciones i
             JOIN clases c ON i.clase_id = c.id
             WHERE i.id = ?`,
            [id]
        );

        if (!enrollment || enrollment.length === 0) {
            return res.status(404).json({ message: 'Inscripción no encontrada' });
        }

        if (enrollment[0].estado === 'cancelado') {
            return res.status(400).json({ message: 'Ya está cancelada' });
        }

        // --- CANCELLATION POLICY CHECK ---
        const nextClassDate = getNextClassDate(enrollment[0].dias, enrollment[0].horario);

        if (nextClassDate) {
            const now = new Date();
            const diffInHours = (nextClassDate - now) / (1000 * 60 * 60);

            if (diffInHours < 6) {
                return res.status(400).json({
                    message: `No se puede cancelar con menos de 6 horas de antelación. La próxima clase es el ${nextClassDate.toLocaleString()}.`
                });
            }
        }
        // ---------------------------------

        // Remove any existing 'cancelado' record for this user/class to prevent duplicate entry error
        await pool.query(
            'DELETE FROM inscripciones WHERE socio_id = ? AND clase_id = ? AND estado = "cancelado"',
            [enrollment[0].socio_id, enrollment[0].clase_id]
        );

        // Update enrollment status
        await pool.query(
            'UPDATE inscripciones SET estado = "cancelado" WHERE id = ?',
            [id]
        );

        // Decrease class capacity
        await pool.query(
            'UPDATE clases SET cupo_actual = GREATEST(cupo_actual - 1, 0) WHERE id = ?',
            [enrollment[0].clase_id]
        );

        res.json({ message: 'Inscripción cancelada' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

// Helper to calculate next class date
function getNextClassDate(daysStr, timeStr) {
    if (!daysStr || !timeStr) return null;

    const daysMap = {
        'Domingo': 0, 'Lunes': 1, 'Martes': 2, 'Miércoles': 3,
        'Jueves': 4, 'Viernes': 5, 'Sábado': 6
    };

    // Parse time (e.g. "10:00 - 11:00" -> "10:00")
    const startTime = timeStr.split(' - ')[0];
    const [hours, minutes] = startTime.split(':').map(Number);

    // Parse days (e.g. "Lunes, Miércoles")
    const classDays = daysStr.split(',').map(d => daysMap[d.trim()]).filter(d => d !== undefined);

    if (classDays.length === 0) return null;

    const now = new Date();
    const currentDay = now.getDay();

    // Find next occurrence
    let daysUntilNext = -1;

    // Check if there is a class later today
    if (classDays.includes(currentDay)) {
        const potentialNext = new Date(now);
        potentialNext.setHours(hours, minutes, 0, 0);
        if (potentialNext > now) {
            return potentialNext;
        }
    }

    // Find next day
    for (let i = 1; i <= 7; i++) {
        const nextDayIndex = (currentDay + i) % 7;
        if (classDays.includes(nextDayIndex)) {
            daysUntilNext = i;
            break;
        }
    }

    if (daysUntilNext !== -1) {
        const nextDate = new Date(now);
        nextDate.setDate(now.getDate() + daysUntilNext);
        nextDate.setHours(hours, minutes, 0, 0);
        return nextDate;
    }

    return null;
}

// Get class members
exports.getClassMembers = async (req, res) => {
    const { clase_id } = req.params;

    try {
        const [members] = await pool.query(
            `SELECT i.id as inscripcion_id, s.id, s.nombre, s.apellido, s.dni, s.email,
             i.fecha_inscripcion, i.estado
             FROM inscripciones i
             JOIN socios s ON i.socio_id = s.id
             WHERE i.clase_id = ? AND i.estado = 'activo'
             ORDER BY i.fecha_inscripcion ASC`,
            [clase_id]
        );
        res.json(members);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

// Mark attendance
exports.markAttendance = async (req, res) => {
    const { inscripcion_id, socio_id, clase_id, fecha, presente } = req.body;

    try {
        await pool.query(
            `INSERT INTO asistencias (inscripcion_id, socio_id, clase_id, fecha, presente)
             VALUES (?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE presente = ?, fecha_registro = NOW()`,
            [inscripcion_id, socio_id, clase_id, fecha, presente, presente]
        );
        res.json({ message: 'Asistencia registrada' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

// Get attendance for a class on a date
exports.getClassAttendance = async (req, res) => {
    const { clase_id, fecha } = req.params;

    try {
        const [attendance] = await pool.query(
            `SELECT a.*, s.nombre, s.apellido
             FROM asistencias a
             JOIN socios s ON a.socio_id = s.id
             WHERE a.clase_id = ? AND a.fecha = ?
             ORDER BY s.apellido, s.nombre`,
            [clase_id, fecha]
        );
        res.json(attendance);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

// Get member attendance history
exports.getMemberAttendance = async (req, res) => {
    const { socio_id } = req.params;

    try {
        const [history] = await pool.query(
            `SELECT a.*, c.nombre as clase_nombre, c.horario
             FROM asistencias a
             JOIN clases c ON a.clase_id = c.id
             WHERE a.socio_id = ? AND a.presente = TRUE
             ORDER BY a.fecha DESC
             LIMIT 100`,
            [socio_id]
        );
        res.json(history);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

// Get member's enrolled classes
exports.getMemberClasses = async (req, res) => {
    const { socio_id } = req.params;

    try {
        const [classes] = await pool.query(
            `SELECT c.*, i.id as inscripcion_id, i.fecha_inscripcion
             FROM inscripciones i
             JOIN clases c ON i.clase_id = c.id
             WHERE i.socio_id = ? AND i.estado = 'activo'
             ORDER BY c.nombre`,
            [socio_id]
        );
        res.json(classes);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};
