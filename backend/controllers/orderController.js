const { Order, Product, User } = require('../models');
const { successResponse, errorResponse } = require('../helpers/response');
const excelJS = require('exceljs');

const createOrder = async (req, res) => {
  try {
    const { items, shippingAddress, notes, paymentMethod } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return errorResponse(res, 'Keranjang belanja kosong atau data tidak valid', 400);
    }

    const invoiceBase = 'INV-' + Date.now();
    const createdOrders = [];

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const { productId, quantity } = item;

      const parsedProductId = parseInt(productId, 10);
      if (isNaN(parsedProductId)) {
        return errorResponse(res, `ID Produk tidak valid (${productId})`, 400);
      }

      const product = await Product.findByPk(parsedProductId);
      if (!product) {
        return errorResponse(res, `Hewan ternak dengan ID ${productId} tidak ditemukan`, 404);
      }

      if (product.stock < quantity) {
        return errorResponse(res, `Stok untuk ${product.name} tidak mencukupi`, 400);
      }

      const uniqueInvoice = `${invoiceBase}-${i}`;

      const order = await Order.create({
        invoiceNumber: uniqueInvoice, 
        userId: req.user.id,
        productId: parsedProductId,
        quantity,
        totalPrice: product.price * quantity,
        shippingAddress: shippingAddress || 'Alamat tidak terisi',
        notes: notes || '-',
        paymentMethod: paymentMethod || 'Transfer Bank (BCA/Mandiri)',
        status: 'pending',
        paymentStatus: 'unpaid'
      });

      await product.update({ stock: product.stock - quantity });
      createdOrders.push(order);
    }

    const lastOrder = await Order.findByPk(createdOrders[0].id, {
      include: [
        { model: Product, as: 'product' },
        { model: User, as: 'user', attributes: { exclude: ['password'] } }
      ]
    });

    return successResponse(res, lastOrder, 'Pesanan berhasil dibuat', 201);
  } catch (error) {
    console.error('❌ ERROR MULTI-ITEM CHECKOUT BACKEND:', error);
    return errorResponse(res, `Gagal memproses transaksi: ${error.message}`, 400);
  }
};

const getOrders = async (req, res) => {
  try {
    const where = {};
    if (req.user.role !== 'admin') { where.userId = req.user.id; }

    const orders = await Order.findAll({
      where,
      include: [{ model: Product, as: 'product' }, { model: User, as: 'user', attributes: { exclude: ['password'] } }],
      order: [['createdAt', 'DESC']]
    });
    return successResponse(res, orders, 'Pesanan berhasil diambil');
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) return errorResponse(res, 'Pesanan tidak ditemukan', 404);
    await order.update({ status: req.body.status });
    return successResponse(res, order, 'Status pesanan berhasil diupdate');
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

const updatePaymentStatus = async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) return errorResponse(res, 'Pesanan tidak ditemukan', 404);
    await order.update({ paymentStatus: req.body.paymentStatus });
    return successResponse(res, order, 'Status pembayaran berhasil diupdate');
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

const exportOrdersExcel = async (req, res) => {
  try {
    // 1. Get all orders with buyer and product info
    const orders = await Order.findAll({
      include: [
        { model: Product, as: 'product' },
        { model: User, as: 'user', attributes: ['fullname', 'username', 'phone'] }
      ],
      order: [['createdAt', 'DESC']]
    });

    // 2. Initialize Excel workbook & worksheet
    const workbook = new excelJS.Workbook();
    const worksheet = workbook.addWorksheet('Laporan Pesanan');

    // 3. Define columns
    worksheet.columns = [
      { header: 'No', key: 'no', width: 6 },
      { header: 'ID Pesanan', key: 'id', width: 12 },
      { header: 'No Invoice', key: 'invoiceNumber', width: 25 },
      { header: 'Nama Pembeli', key: 'buyerName', width: 25 },
      { header: 'Username Pembeli', key: 'buyerUsername', width: 20 },
      { header: 'No. Telp Pembeli', key: 'buyerPhone', width: 20 },
      { header: 'Nama Ternak', key: 'productName', width: 25 },
      { header: 'Harga Satuan', key: 'productPrice', width: 18 },
      { header: 'Jumlah (Ekor)', key: 'quantity', width: 15 },
      { header: 'Total Bayar', key: 'totalPrice', width: 20 },
      { header: 'Metode Pembayaran', key: 'paymentMethod', width: 25 },
      { header: 'Status Pembayaran', key: 'paymentStatus', width: 20 },
      { header: 'Status Pesanan', key: 'status', width: 15 },
      { header: 'Alamat Pengiriman', key: 'shippingAddress', width: 35 },
      { header: 'Catatan', key: 'notes', width: 25 },
      { header: 'Tanggal Pesanan', key: 'createdAt', width: 22 }
    ];

    // Style the header row
    worksheet.getRow(1).eachCell((cell) => {
      cell.font = { bold: true, color: { argb: 'FFFFFF' }, name: 'Segoe UI', size: 11 };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: '1B3D2B' } // Dark Green matching FarmStore UI
      };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
    });
    worksheet.getRow(1).height = 28;

    const translateStatus = (status) => {
      switch (status) {
        case 'pending': return 'Menunggu';
        case 'confirmed': return 'Diproses';
        case 'shipped': return 'Dikirim';
        case 'delivered': return 'Selesai';
        case 'cancelled': return 'Batal';
        default: return status;
      }
    };

    // 4. Add data rows
    orders.forEach((order, index) => {
      worksheet.addRow({
        no: index + 1,
        id: order.id,
        invoiceNumber: order.invoiceNumber || `INV-${order.id}`,
        buyerName: order.user?.fullname || '-',
        buyerUsername: order.user?.username || '-',
        buyerPhone: order.user?.phone || '-',
        productName: order.product?.name || 'Produk dihapus',
        productPrice: order.product ? Number(order.product.price) : 0,
        quantity: order.quantity,
        totalPrice: Number(order.totalPrice),
        paymentMethod: order.paymentMethod || '-',
        paymentStatus: order.paymentStatus === 'paid' ? 'Lunas' : 'Belum Bayar',
        status: translateStatus(order.status),
        shippingAddress: order.shippingAddress || '-',
        notes: order.notes || '-',
        createdAt: order.createdAt ? new Date(order.createdAt).toLocaleString('id-ID') : '-'
      });
    });

    // Format row heights, cell borders, alignment, and numbers
    worksheet.eachRow((row, rowNumber) => {
      row.height = 22;
      if (rowNumber > 1) {
        row.getCell(8).numFmt = '"Rp"#,##0';
        row.getCell(10).numFmt = '"Rp"#,##0';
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

    // 5. Send file download response
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename=' + `Laporan_Transaksi_FarmStore_${Date.now()}.xlsx`
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('❌ ERROR EXPORT EXCEL:', error);
    return res.status(500).json({ message: 'Gagal mengekspor data ke Excel: ' + error.message });
  }
};

// BAGIAN PENTING: Pastikan semua nama fungsi ada di dalam sini
module.exports = { 
  createOrder, 
  getOrders, 
  updateOrderStatus, 
  updatePaymentStatus,
  exportOrdersExcel
};