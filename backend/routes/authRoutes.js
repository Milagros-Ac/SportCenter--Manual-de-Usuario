const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/login', authController.loginSocio);
router.post('/staff/login', authController.loginStaff);
router.post('/register', authController.registerSocio);

module.exports = router;
