const express = require('express');
const router = express.Router();
const socioController = require('../controllers/socioController');
const badgeController = require('../controllers/badgeController');
const ratingController = require('../controllers/ratingController');
const pagosController = require('../controllers/pagosController');
const { authenticateToken } = require('../middleware/authMiddleware');

// === ENHANCED CHECK-IN ROUTES (Must be before parameterized routes) ===

// Get authenticated socio profile (Must be before /:dni)
router.get('/me', authenticateToken, socioController.getSocioProfile);
router.put('/me', authenticateToken, socioController.updateMyProfile);

// Generate QR code for member (authenticated)
router.get('/qr', authenticateToken, socioController.generateQR);

// Check-in with QR code validation
router.post('/checkin/qr', socioController.checkInWithQR);

// Get all recent visits (for dashboard)
router.get('/visitas/recent', socioController.getRecentVisits);

// === STANDARD CRUD ROUTES ===

// Obtener todos los socios
router.get('/', socioController.getAllSocios);

// Búsqueda y filtrado de socios (Must be before /:dni)
router.get('/search/query', socioController.searchSocios);

// Obtener todos los pagos (Must be before /:id)
router.get('/pagos/all', socioController.getAllPagos);

// Registrar un nuevo pago
router.post('/pagos/new', socioController.createPago);

// Registrar una visita (check-in/check-out)
router.post('/visitas/new', socioController.registerVisit);

// Obtener un socio por DNI (Parameterized route - keep towards end)
router.get('/:dni', socioController.getSocioByDni);

// Crear un nuevo socio (desde el panel de staff)
router.post('/', socioController.createSocio);

// Actualizar un socio
router.put('/:id', socioController.updateSocio);

// Eliminar un socio
router.delete('/:id', socioController.deleteSocio);

// Obtener historial de pagos de un socio
router.get('/:id/pagos', socioController.getPagosBySocio);

// Obtener historial de visitas de un socio
router.get('/:id/visitas', socioController.getVisitasBySocio);

// Generate QR code for specific member (by ID)
router.get('/:id/qr', socioController.generateQR);

// Get visit history for a member
router.get('/:socio_id/visitas/history', socioController.getVisitHistory);

// Get visit statistics for a member
router.get('/:socio_id/visitas/stats', socioController.getVisitStats);

// === NEW FEATURES ROUTES ===

// Get user badges
router.get('/badges/my', authenticateToken, badgeController.getUserBadges);

// Generate PDF Receipt
router.get('/pagos/:id/pdf', authenticateToken, pagosController.generateReceiptPDF);

// Submit Class Rating
router.post('/ratings', authenticateToken, ratingController.submitRating);

module.exports = router;
