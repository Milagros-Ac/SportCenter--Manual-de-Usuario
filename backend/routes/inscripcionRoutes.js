const express = require('express');
const router = express.Router();
const inscripcionController = require('../controllers/inscripcionController');

// Enroll member in class
router.post('/', inscripcionController.enrollMember);

// Cancel enrollment
router.delete('/:id', inscripcionController.cancelEnrollment);

// Get class members
router.get('/clase/:clase_id', inscripcionController.getClassMembers);

// Get member's enrolled classes
router.get('/socio/:socio_id', inscripcionController.getMemberClasses);

// Mark attendance
router.post('/asistencia', inscripcionController.markAttendance);

// Get class attendance for a date
router.get('/asistencia/clase/:clase_id/fecha/:fecha', inscripcionController.getClassAttendance);

// Get member attendance history
router.get('/asistencia/socio/:socio_id', inscripcionController.getMemberAttendance);

module.exports = router;
