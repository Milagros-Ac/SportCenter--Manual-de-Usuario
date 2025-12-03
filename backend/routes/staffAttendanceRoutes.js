const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/staffAttendanceController');

router.post('/check-in', attendanceController.checkIn);
router.post('/check-out', attendanceController.checkOut);
router.get('/staff/:id', attendanceController.getAttendanceByStaff);
router.get('/latest', attendanceController.getLatestAttendance);

module.exports = router;
