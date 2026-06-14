const express = require('express');
const orderController = require('../controllers/orderController');
const { authenticate, isUser, isAdmin, isUserOrAdmin } = require('../middleware/auth');

// Debugging: Cek apakah fungsi terbaca
console.log("Debug orderController:", orderController);

const { createOrder, getOrders, updateOrderStatus, updatePaymentStatus, exportOrdersExcel } = orderController;

const router = express.Router();

// User membuat pesanan (hanya user biasa)
router.post('/', authenticate, isUser, createOrder);

// Export Excel — Admin only, token via query param didukung
router.get('/export', authenticate, isAdmin, exportOrdersExcel);

// Ambil pesanan — user lihat miliknya sendiri, admin lihat semua (logika di controller)
router.get('/', authenticate, isUserOrAdmin, getOrders);

// Admin mengubah status pesanan & pembayaran
router.put('/:id/status', authenticate, isAdmin, updateOrderStatus);
router.put('/:id/payment', authenticate, isAdmin, updatePaymentStatus);

module.exports = router;