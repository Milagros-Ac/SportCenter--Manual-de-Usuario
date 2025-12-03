const express = require('express');
const router = express.Router();
const pagosController = require('../controllers/pagosController');
const { authenticateToken } = require('../middleware/authMiddleware');

// Authenticated user routes (must be first)
router.post('/me/pay', authenticateToken, pagosController.createPaymentForUser);
router.get('/me', authenticateToken, pagosController.getMyPayments);

// Admin/staff routes
router.get('/', pagosController.getAllPagos);
router.post('/', pagosController.createPago);
router.get('/socio/:id', pagosController.getPagosBySocio);

module.exports = router;
