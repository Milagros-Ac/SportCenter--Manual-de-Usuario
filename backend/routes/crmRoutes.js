const express = require('express');
const router = express.Router();
const crmController = require('../controllers/crmController');

// Templates routes
router.get('/templates', crmController.getTemplates);
router.post('/templates', crmController.createTemplate);
router.put('/templates/:id', crmController.updateTemplate);
router.delete('/templates/:id', crmController.deleteTemplate);

// Messaging routes
router.post('/send', crmController.sendMessage);
router.get('/history', crmController.getHistory);
router.get('/history/:socioId', crmController.getMemberHistory);

// Staff Dashboard CRM routes
router.post('/dashboard/send-message', crmController.sendCRMMessage);
router.get('/dashboard/messages', crmController.getCRMMessages);

module.exports = router;
