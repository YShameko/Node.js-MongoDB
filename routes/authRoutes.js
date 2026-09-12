const express = require('express');
const router = express.Router();

const { register, login, getMe, refreshToken, logout } = require('../controllers/authController');
const authMiddleware = require('../middlewares/authMiddleware');

// Публічні маршрути
router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refreshToken);
router.post('/logout', logout);

// Захищений маршрут (потребує Bearer токен)
router.get('/me', authMiddleware, getMe);

module.exports = router;