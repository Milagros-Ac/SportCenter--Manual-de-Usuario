const express = require('express');
const router = express.Router();
const notificacionController = require('../controllers/notificacionController');
const { authenticateToken } = require('../middleware/authMiddleware');

// Rutas públicas (o protegidas para socios)
router.get('/', authenticateToken, notificacionController.getActiveNotifications);

// Rutas para staff (protegidas, por ahora solo definimos la estructura)
// router.post('/', authenticateToken, requireStaffRole, notificacionController.createNotification);

module.exports = router;
