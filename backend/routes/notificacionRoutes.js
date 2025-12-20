const express = require('express');
const router = express.Router();
const notificacionController = require('../controllers/notificacionController');
const { authenticateToken } = require('../middleware/authMiddleware');


router.get('/', authenticateToken, notificacionController.getActiveNotifications);



module.exports = router;
