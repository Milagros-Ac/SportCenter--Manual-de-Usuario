const express = require('express');
const router = express.Router();
const equipamientoController = require('../controllers/equipamientoController');

router.get('/', equipamientoController.getAllEquipamiento);
router.post('/', equipamientoController.createEquipamiento);
router.put('/:id', equipamientoController.updateEquipamiento);
router.delete('/:id', equipamientoController.deleteEquipamiento);
router.put('/:id/status', equipamientoController.updateStatus);

// Maintenance Routes
router.post('/maintenance/schedule', equipamientoController.scheduleMaintenance);
router.get('/maintenance/scheduled', equipamientoController.getScheduledMaintenance);
router.post('/maintenance/complete', equipamientoController.completeMaintenance);
router.get('/maintenance/alerts', equipamientoController.getMaintenanceAlerts);
router.get('/maintenance/costs', equipamientoController.getCostAnalysis);
router.get('/:id/history', equipamientoController.getEquipmentHistory);

module.exports = router;
