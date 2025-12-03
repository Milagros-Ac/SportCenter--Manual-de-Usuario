const db = require('../config/config');

// Registrar asistencia
exports.registerAttendance = async (req, res) => {
    const socioId = req.user.id; // From auth middleware
    const today = new Date().toISOString().split('T')[0];
    const now = new Date().toLocaleTimeString('it-IT'); // HH:MM:SS format

    try {
        // Check if already registered today
        const [existing] = await db.query(
            'SELECT * FROM asistencias WHERE socio_id = ? AND fecha = ?',
            [socioId, today]
        );

        if (existing.length > 0) {
            return res.status(400).json({ message: 'Ya has registrado tu asistencia hoy.' });
        }

        await db.query(
            'INSERT INTO asistencias (socio_id, fecha, hora_entrada) VALUES (?, ?, ?)',
            [socioId, today, now]
        );

        res.status(201).json({ message: 'Asistencia registrada exitosamente.' });
    } catch (error) {
        console.error('Error registering attendance:', error);
        res.status(500).json({ message: 'Error al registrar la asistencia.' });
    }
};

// Obtener historial de asistencias
exports.getMyAttendances = async (req, res) => {
    const socioId = req.user.id;

    try {
        const [asistencias] = await db.query(
            'SELECT * FROM asistencias WHERE socio_id = ? ORDER BY fecha DESC',
            [socioId]
        );
        res.json(asistencias);
    } catch (error) {
        console.error('Error fetching attendances:', error);
        res.status(500).json({ message: 'Error al obtener el historial.' });
    }
};

// Obtener estadísticas de asistencia
exports.getAttendanceStats = async (req, res) => {
    const socioId = req.user.id;
    const today = new Date();
    const currentMonth = today.getMonth() + 1;
    const currentYear = today.getFullYear();

    try {
        // Total asistencias este mes
        const [monthStats] = await db.query(
            'SELECT COUNT(*) as total FROM asistencias WHERE socio_id = ? AND MONTH(fecha) = ? AND YEAR(fecha) = ?',
            [socioId, currentMonth, currentYear]
        );

        // Racha actual (cálculo simplificado)
        // En una implementación real, esto requeriría una query más compleja o procesamiento en JS
        const [lastAttendances] = await db.query(
            'SELECT fecha FROM asistencias WHERE socio_id = ? ORDER BY fecha DESC LIMIT 30',
            [socioId]
        );

        let streak = 0;
        if (lastAttendances.length > 0) {
            // Lógica simple de racha: contar días consecutivos hacia atrás desde hoy o ayer
            // Esto es un placeholder, la lógica de racha exacta puede ser compleja
            streak = calculateStreak(lastAttendances);
        }

        res.json({
            monthTotal: monthStats[0].total,
            streak: streak
        });
    } catch (error) {
        console.error('Error fetching stats:', error);
        res.status(500).json({ message: 'Error al obtener estadísticas.' });
    }
};

function calculateStreak(dates) {
    if (dates.length === 0) return 0;

    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check if the most recent attendance is today or yesterday
    const lastDate = new Date(dates[0].fecha);
    lastDate.setHours(0, 0, 0, 0);

    const diffTime = Math.abs(today - lastDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays > 1) return 0; // Streak broken if last attendance was before yesterday

    streak = 1;
    for (let i = 0; i < dates.length - 1; i++) {
        const curr = new Date(dates[i].fecha);
        const prev = new Date(dates[i + 1].fecha);

        const dayDiff = (curr - prev) / (1000 * 60 * 60 * 24);

        if (dayDiff === 1) {
            streak++;
        } else {
            break;
        }
    }
    return streak;
}
