const db = require('../config/config');

const getAllClases = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM clases');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const createClase = async (req, res) => {
    // Adaptar datos del frontend a la estructura de la DB
    const {
        nombre,
        descripcion,
        hora_inicio,
        hora_fin,
        dias_semana,
        capacidad,
        estado,
        instructor_id,
        // Fallbacks
        horario,
        dias,
        profesor,
        cupo_maximo
    } = req.body;

    // Mapeo de campos
    const dbNombre = nombre;
    const dbHorario = (hora_inicio && hora_fin) ? `${hora_inicio} - ${hora_fin}` : (horario || 'Por definir');
    const dbDias = dias_semana || dias || 'Por definir';
    const dbProfesor = profesor || 'Por asignar'; // La DB espera un string, el frontend manda ID o null
    const dbCupoMaximo = parseInt(capacidad) || parseInt(cupo_maximo) || 20;

    // --- VALIDACIÓN DE DURACIÓN (Requisito: ~1 hora) ---
    if (hora_inicio && hora_fin) {
        const start = new Date(`1970-01-01T${hora_inicio}`);
        const end = new Date(`1970-01-01T${hora_fin}`);
        const diffMinutes = (end - start) / (1000 * 60);

        if (diffMinutes < 45 || diffMinutes > 90) {
            return res.status(400).json({
                message: 'La duración de la clase debe ser de aproximadamente 1 hora (entre 45 y 90 minutos).'
            });
        }
    }

    try {
        const [result] = await db.query(
            'INSERT INTO clases (nombre, horario, dias, profesor, cupo_maximo) VALUES (?, ?, ?, ?, ?)',
            [dbNombre, dbHorario, dbDias, dbProfesor, dbCupoMaximo]
        );
        res.status(201).json({ id: result.insertId, message: 'Clase creada exitosamente' });
    } catch (error) {
        console.error("Error creating class:", error);
        res.status(500).json({ message: error.message });
    }
};

const updateClase = async (req, res) => {
    const { id } = req.params;
    const {
        nombre,
        hora_inicio,
        hora_fin,
        dias_semana,
        capacidad,
        horario,
        dias,
        profesor,
        cupo_maximo
    } = req.body;

    const dbNombre = nombre;
    const dbHorario = (hora_inicio && hora_fin) ? `${hora_inicio} - ${hora_fin}` : horario;
    const dbDias = dias_semana || dias;
    const dbProfesor = profesor;
    const dbCupoMaximo = capacidad || cupo_maximo;

    try {
        // Construir query dinámica para actualizar solo lo que se envía
        let fields = [];
        let values = [];

        if (dbNombre) { fields.push('nombre = ?'); values.push(dbNombre); }
        if (dbHorario) { fields.push('horario = ?'); values.push(dbHorario); }
        if (dbDias) { fields.push('dias = ?'); values.push(dbDias); }
        if (dbProfesor) { fields.push('profesor = ?'); values.push(dbProfesor); }
        if (dbCupoMaximo) { fields.push('cupo_maximo = ?'); values.push(dbCupoMaximo); }

        if (fields.length === 0) return res.json({ message: 'Nada que actualizar' });

        values.push(id);

        await db.query(
            `UPDATE clases SET ${fields.join(', ')} WHERE id = ?`,
            values
        );
        res.json({ message: 'Clase actualizada' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const deleteClase = async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('DELETE FROM clases WHERE id = ?', [id]);
        res.json({ message: 'Clase eliminada' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getAllClases, createClase, updateClase, deleteClase };
