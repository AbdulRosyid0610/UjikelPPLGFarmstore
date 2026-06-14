const express = require('express');
const { register, login, getProfile, updateProfile, getCustomers } = require('../controllers/authController');
const { authenticate, isAdmin, isUserOrAdmin } = require('../middleware/auth');

const router = express.Router();

// Publik: register dan login tidak butuh token
router.post('/register', register);
router.post('/login', login);

// User & Admin: bisa lihat dan update profile sendiri
router.get('/profile', authenticate, isUserOrAdmin, getProfile);
router.put('/profile', authenticate, isUserOrAdmin, updateProfile);

// Admin only: melihat daftar semua pelanggan
router.get('/customers', authenticate, isAdmin, getCustomers);

module.exports = router;