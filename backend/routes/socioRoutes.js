const express = require('express');
const router = express.Router();
const socioController = require('../controllers/socioController');
const badgeController = require('../controllers/badgeController');
const ratingController = require('../controllers/ratingController');
const pagosController = require('../controllers/pagosController');
const { authenticateToken } = require('../middleware/authMiddleware');

router.get('/me', authenticateToken, socioController.getSocioProfile);
router.put('/me', authenticateToken, socioController.updateMyProfile);

router.get('/qr', authenticateToken, socioController.generateQR);

router.post('/checkin/qr', socioController.checkInWithQR);

router.get('/visitas/recent', socioController.getRecentVisits);


router.get('/', socioController.getAllSocios);

router.get('/search/query', socioController.searchSocios);

router.get('/pagos/all', socioController.getAllPagos);

router.post('/pagos/new', socioController.createPago);

router.post('/visitas/new', socioController.registerVisit);

router.get('/:dni', socioController.getSocioByDni);

router.post('/', socioController.createSocio);

router.put('/:id', socioController.updateSocio);

router.delete('/:id', socioController.deleteSocio);

router.get('/:id/pagos', socioController.getPagosBySocio);

router.get('/:id/visitas', socioController.getVisitasBySocio);

router.get('/:id/qr', socioController.generateQR);

router.get('/:socio_id/visitas/history', socioController.getVisitHistory);

router.get('/:socio_id/visitas/stats', socioController.getVisitStats);


router.get('/badges/my', authenticateToken, badgeController.getUserBadges);

router.get('/pagos/:id/pdf', authenticateToken, pagosController.generateReceiptPDF);

router.post('/ratings', authenticateToken, ratingController.submitRating);

module.exports = router;
