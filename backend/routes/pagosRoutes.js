const express = require('express');
const router = express.Router();
const pagosController = require('../controllers/pagosController');
const { authenticateToken } = require('../middleware/authMiddleware');


router.post('/me/pay', authenticateToken, pagosController.createPaymentForUser);
router.get('/me', authenticateToken, pagosController.getMyPayments);


router.get('/', pagosController.getAllPagos);
router.post('/', pagosController.createPago);
router.get('/socio/:id', pagosController.getPagosBySocio);

module.exports = router;
