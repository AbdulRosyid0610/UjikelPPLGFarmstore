const { User } = require('../models');
const { Op } = require('sequelize');
const jwt = require('jsonwebtoken');
const { successResponse, errorResponse } = require('../helpers/response');

// REGISTER
const register = async (req, res) => {
  try {
    const { username, email, password, fullname, phone, address } = req.body;

    const existingUser = await User.findOne({
      where: {
        [Op.or]: [
          { username },
          { email }
        ]
      }
    });

    if (existingUser) {
      return errorResponse(
        res,
        'Username atau email sudah terdaftar',
        400
      );
    }

    const user = await User.create({
      username,
      email,
      password,
      fullname,
      phone,
      address,
      role: 'user'
    });

    const { password: _, ...userWithoutPassword } = user.toJSON();

    return successResponse(
      res,
      userWithoutPassword,
      'Registrasi berhasil',
      201
    );
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

// LOGIN
const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    console.log('===== LOGIN DEBUG =====');
    console.log('Username Input:', username);

    const user = await User.findOne({
      where: { username }
    });

    console.log('User ditemukan:', !!user);

    if (!user) {
      return errorResponse(res, 'User tidak ditemukan', 401);
    }

    const passwordMatch = await user.comparePassword(password);

    console.log('Password Match:', passwordMatch);

    if (!passwordMatch) {
      return errorResponse(res, 'Password salah', 401);
    }

    if (!user.isActive) {
      return errorResponse(res, 'Akun tidak aktif', 401);
    }

    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        role: user.role
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN
      }
    );

    const { password: _, ...userWithoutPassword } = user.toJSON();

    return successResponse(
      res,
      {
        user: userWithoutPassword,
        token
      },
      'Login berhasil'
    );
  } catch (error) {
    console.error('LOGIN ERROR:', error);
    return errorResponse(res, error.message);
  }
};

// GET PROFILE
const getProfile = async (req, res) => {
  try {
    const { password: _, ...user } = req.user.toJSON();

    return successResponse(
      res,
      user,
      'Profile berhasil diambil'
    );
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

// UPDATE PROFILE
const updateProfile = async (req, res) => {
  try {
    const { fullname, phone, address } = req.body;

    await req.user.update({
      fullname,
      phone,
      address
    });

    const { password: _, ...user } = req.user.toJSON();

    return successResponse(
      res,
      user,
      'Profile berhasil diupdate'
    );
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

// GET ALL CUSTOMERS (Admin only)
const getCustomers = async (req, res) => {
  try {
    const customers = await User.findAll({
      where: { role: 'user' },
      attributes: { exclude: ['password'] }
    });
    return successResponse(res, customers, 'Pelanggan berhasil diambil');
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  getCustomers
};