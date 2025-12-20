const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');


router.get('/revenue', analyticsController.getRevenueAnalytics);


router.get('/attendance', analyticsController.getAttendanceAnalytics);


router.get('/members', analyticsController.getMemberAnalytics);


router.get('/classes', analyticsController.getClassAnalytics);


router.get('/projections', analyticsController.getRevenueProjections);


router.get('/comparative', analyticsController.getComparativeAnalytics);


router.get('/metrics', analyticsController.getKeyMetrics);

module.exports = router;
