const db = require('../config/config');

// Submit a rating for a class
exports.submitRating = async (req, res) => {
    const { classId, rating, comment } = req.body;
    const userId = req.user.id;

    if (!classId || !rating) {
        return res.status(400).json({ message: 'Class ID and rating are required' });
    }

    if (rating < 1 || rating > 5) {
        return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    try {
        // Verify user attended the class (optional but recommended)
        // For now, we assume frontend checks this or we trust the request if authenticated
        // A robust check would be: SELECT * FROM asistencias WHERE socio_id = ? AND clase_id = ?

        const [result] = await db.query(
            'INSERT INTO class_ratings (class_id, user_id, rating, comment) VALUES (?, ?, ?, ?)',
            [classId, userId, rating, comment]
        );

        res.status(201).json({ message: 'Rating submitted successfully', id: result.insertId });
    } catch (error) {
        console.error('Error submitting rating:', error);
        res.status(500).json({ message: 'Error al enviar la calificación' });
    }
};

// Get ratings for a class (optional, for future use)
exports.getClassRatings = async (req, res) => {
    const { classId } = req.params;
    try {
        const [rows] = await db.query(
            'SELECT r.*, s.nombre, s.apellido FROM class_ratings r JOIN socios s ON r.user_id = s.id WHERE r.class_id = ? ORDER BY r.created_at DESC',
            [classId]
        );
        res.json(rows);
    } catch (error) {
        console.error('Error fetching ratings:', error);
        res.status(500).json({ message: 'Error al obtener calificaciones' });
    }
};
