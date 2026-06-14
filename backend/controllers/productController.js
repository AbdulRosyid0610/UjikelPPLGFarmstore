const { Product, Category } = require('../models');
const { Op } = require('sequelize');
const excelJS = require('exceljs');

// Get all products with category filter
const getProducts = async (req, res) => {
  try {
    const { page = 1, limit = 12, category } = req.query;
    const offset = (page - 1) * limit;

    let where = {};
    let categoryWhere = {};

    // Jika ada filter kategori berdasarkan nama (sapi, ayam, dll)
    if (category && category !== 'semua') {
      categoryWhere.slug = category;
    }

    const { count, rows } = await Product.findAndCountAll({
      where,
      include: [
        {
          model: Category,
          as: 'category',
          where: Object.keys(categoryWhere).length > 0 ? categoryWhere : undefined,
          attributes: ['id', 'name', 'slug']
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('Error in getProducts:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get product by ID
const getProductById = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name', 'slug']
        }
      ]
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produk tidak ditemukan'
      });
    }

    await product.increment('viewCount');

    res.json({
      success: true,
      data: product
    });
  } catch (error) {
    console.error('Error in getProductById:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Create product (Admin only)
const createProduct = async (req, res) => {
  try {
    const { name, price, stock, description, categoryId, weight, age } = req.body;
    const slug = name.toLowerCase().replace(/ /g, '-') + '-' + Date.now();
    const image = req.file ? `/uploads/products/${req.file.filename}` : null;

    const product = await Product.create({
      name,
      slug,
      price: parseInt(price),
      stock: parseInt(stock),
      description,
      categoryId: parseInt(categoryId),
      weight: weight ? parseFloat(weight) : null,
      age,
      image
    });

    res.status(201).json({
      success: true,
      data: product,
      message: 'Produk berhasil ditambahkan'
    });
  } catch (error) {
    console.error('Error in createProduct:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update product (Admin only)
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produk tidak ditemukan'
      });
    }

    const { name, price, stock, description, categoryId, weight, age, isAvailable } = req.body;

    const updateData = {
      name,
      price: parseInt(price),
      stock: parseInt(stock),
      description,
      categoryId: parseInt(categoryId),
      weight: weight ? parseFloat(weight) : null,
      age
    };

    if (isAvailable !== undefined) {
      updateData.isAvailable = isAvailable === 'true' || isAvailable === true || isAvailable === '1' || isAvailable === 1;
    }

    if (req.file) {
      updateData.image = `/uploads/products/${req.file.filename}`;
    }

    await product.update(updateData);

    res.json({
      success: true,
      data: product,
      message: 'Produk berhasil diupdate'
    });
  } catch (error) {
    console.error('Error in updateProduct:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Delete product (Admin only)
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produk tidak ditemukan'
      });
    }

    await product.destroy();

    res.json({
      success: true,
      message: 'Produk berhasil dihapus'
    });
  } catch (error) {
    console.error('Error in deleteProduct:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const exportProductsExcel = async (req, res) => {
  try {
    const products = await Product.findAll({
      include: [{ model: Category, as: 'category' }],
      order: [['name', 'ASC']]
    });

    const workbook = new excelJS.Workbook();
    const worksheet = workbook.addWorksheet('Daftar Produk');

    worksheet.columns = [
      { header: 'No', key: 'no', width: 6 },
      { header: 'ID Produk', key: 'id', width: 12 },
      { header: 'Nama Ternak', key: 'name', width: 25 },
      { header: 'Kategori', key: 'categoryName', width: 20 },
      { header: 'Harga', key: 'price', width: 18 },
      { header: 'Stok', key: 'stock', width: 12 },
      { header: 'Umur', key: 'age', width: 15 },
      { header: 'Berat (kg)', key: 'weight', width: 15 },
      { header: 'Tersedia', key: 'isAvailable', width: 15 },
      { header: 'Deskripsi', key: 'description', width: 40 }
    ];

    worksheet.getRow(1).eachCell((cell) => {
      cell.font = { bold: true, color: { argb: 'FFFFFF' }, name: 'Segoe UI', size: 11 };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: '1B3D2B' }
      };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
    });
    worksheet.getRow(1).height = 28;

    products.forEach((product, index) => {
      worksheet.addRow({
        no: index + 1,
        id: product.id,
        name: product.name,
        categoryName: product.category?.name || '-',
        price: Number(product.price),
        stock: product.stock,
        age: product.age || '-',
        weight: product.weight ? Number(product.weight) : '-',
        isAvailable: product.isAvailable ? 'Tersedia' : 'Kosong',
        description: product.description || '-'
      });
    });

    worksheet.eachRow((row, rowNumber) => {
      row.height = 22;
      if (rowNumber > 1) {
        row.getCell(5).numFmt = '"Rp"#,##0';
        row.eachCell((cell) => {
          cell.font = { name: 'Segoe UI', size: 10 };
          cell.alignment = { vertical: 'middle' };
          cell.border = {
            top: { style: 'thin', color: { argb: 'E2E8F0' } },
            left: { style: 'thin', color: { argb: 'E2E8F0' } },
            bottom: { style: 'thin', color: { argb: 'E2E8F0' } },
            right: { style: 'thin', color: { argb: 'E2E8F0' } }
          };
        });
      }
    });

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename=' + `Daftar_Ternak_FarmStore_${Date.now()}.xlsx`
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('❌ ERROR EXPORT PRODUCTS EXCEL:', error);
    return res.status(500).json({ message: 'Gagal mengekspor data produk ke Excel: ' + error.message });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  exportProductsExcel
};