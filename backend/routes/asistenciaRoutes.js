const express = require('express');
const router = express.Router();
const asistenciaController = require('../controllers/asistenciaController');
const { authenticateToken } = require('../middleware/authMiddleware');

// Rutas protegidas (requieren autenticación)
router.post('/', authenticateToken, asistenciaController.registerAttendance);
router.get('/me', authenticateToken, asistenciaController.getMyAttendances);
router.get('/me/stats', authenticateToken, asistenciaController.getAttendanceStats);

module.exports = router;
