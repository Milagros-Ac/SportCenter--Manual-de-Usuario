const express = require('express');
const router = express.Router();
const inscripcionController = require('../controllers/inscripcionController');


router.post('/', inscripcionController.enrollMember);


router.delete('/:id', inscripcionController.cancelEnrollment);


router.get('/clase/:clase_id', inscripcionController.getClassMembers);


router.get('/socio/:socio_id', inscripcionController.getMemberClasses);


router.post('/asistencia', inscripcionController.markAttendance);


router.get('/asistencia/clase/:clase_id/fecha/:fecha', inscripcionController.getClassAttendance);


router.get('/asistencia/socio/:socio_id', inscripcionController.getMemberAttendance);

module.exports = router;
