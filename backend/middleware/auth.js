const jwt = require('jsonwebtoken');
const { User } = require('../models');

// ─────────────────────────────────────────────────────────────
//  MIDDLEWARE 1: authenticate
//  Verifikasi JWT token dari header Authorization atau ?token=
//  Menyimpan data user yang login ke req.user
// ─────────────────────────────────────────────────────────────
const authenticate = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1] || req.query.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Akses ditolak. Token autentikasi tidak ditemukan.'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Akses ditolak. Akun tidak ditemukan.'
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Akses ditolak. Akun Anda telah dinonaktifkan.'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Akses ditolak. Token tidak valid atau sudah kadaluarsa.'
    });
  }
};

// ─────────────────────────────────────────────────────────────
//  MIDDLEWARE 2: isUser
//  Memastikan yang mengakses endpoint adalah user biasa.
//  HARUS digunakan SETELAH authenticate.
// ─────────────────────────────────────────────────────────────
const isUser = (req, res, next) => {
  if (req.user.role !== 'user') {
    return res.status(403).json({
      success: false,
      message: 'Akses ditolak. Endpoint ini hanya untuk pelanggan (user).'
    });
  }
  next();
};

// ─────────────────────────────────────────────────────────────
//  MIDDLEWARE 3: isAdmin
//  Memastikan yang mengakses endpoint adalah admin.
//  HARUS digunakan SETELAH authenticate.
// ─────────────────────────────────────────────────────────────
const isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Akses ditolak. Endpoint ini hanya untuk admin.'
    });
  }
  next();
};

// ─────────────────────────────────────────────────────────────
//  MIDDLEWARE 4: isUserOrAdmin
//  Mengizinkan akses untuk user MAUPUN admin.
//  Berguna untuk endpoint yang bisa diakses keduanya (misal: GET /orders).
//  HARUS digunakan SETELAH authenticate.
// ─────────────────────────────────────────────────────────────
const isUserOrAdmin = (req, res, next) => {
  if (req.user.role !== 'user' && req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Akses ditolak. Role tidak dikenali.'
    });
  }
  next();
};

module.exports = { authenticate, isUser, isAdmin, isUserOrAdmin };