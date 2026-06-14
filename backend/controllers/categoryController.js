const { Category } = require('../models');
const { successResponse, errorResponse } = require('../helpers/response');

const getCategories = async (req, res) => {
  try {
    const categories = await Category.findAll();
    successResponse(res, categories, 'Kategori berhasil diambil');
  } catch (error) {
    errorResponse(res, error.message);
  }
};

const createCategory = async (req, res) => {
  try {
    const { name, slug, icon, description } = req.body;
    const category = await Category.create({ name, slug, icon, description });
    successResponse(res, category, 'Kategori berhasil ditambahkan', 201);
  } catch (error) {
    errorResponse(res, error.message);
  }
};

const updateCategory = async (req, res) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) {
      return errorResponse(res, 'Kategori tidak ditemukan', 404);
    }
    await category.update(req.body);
    successResponse(res, category, 'Kategori berhasil diupdate');
  } catch (error) {
    errorResponse(res, error.message);
  }
};

const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) {
      return errorResponse(res, 'Kategori tidak ditemukan', 404);
    }
    await category.destroy();
    successResponse(res, null, 'Kategori berhasil dihapus');
  } catch (error) {
    errorResponse(res, error.message);
  }
};

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };