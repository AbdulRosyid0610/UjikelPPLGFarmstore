const express = require('express');
const { getProducts, getProductById, createProduct, updateProduct, deleteProduct, exportProductsExcel } = require('../controllers/productController');
const { authenticate, isAdmin } = require('../middleware/auth');
const upload = require('../middleware/uploadFile');

const router = express.Router();

// Publik: siapa saja bisa melihat produk
router.get('/', getProducts);

// Admin only: export Excel (sebelum /:id agar tidak bentrok)
router.get('/export', authenticate, isAdmin, exportProductsExcel);

// Publik: detail satu produk
router.get('/:id', getProductById);

// Admin only: tambah, edit, hapus produk
router.post('/', authenticate, isAdmin, upload.single('image'), createProduct);
router.put('/:id', authenticate, isAdmin, upload.single('image'), updateProduct);
router.delete('/:id', authenticate, isAdmin, deleteProduct);

module.exports = router;