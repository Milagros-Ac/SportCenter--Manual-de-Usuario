const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');

// Revenue analytics
router.get('/revenue', analyticsController.getRevenueAnalytics);

// Attendance analytics
router.get('/attendance', analyticsController.getAttendanceAnalytics);

// Member analytics & retention
router.get('/members', analyticsController.getMemberAnalytics);

// Class analytics
router.get('/classes', analyticsController.getClassAnalytics);

// Revenue projections
router.get('/projections', analyticsController.getRevenueProjections);

// Comparative analytics
router.get('/comparative', analyticsController.getComparativeAnalytics);

// Key metrics summary
router.get('/metrics', analyticsController.getKeyMetrics);

module.exports = router;
