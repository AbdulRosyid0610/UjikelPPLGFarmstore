import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { 
  FaShoppingCart, 
  FaBox, 
  FaTruck, 
  FaCheckCircle, 
  FaTachometerAlt, 
  FaPaw, 
  FaUsers, 
  FaSpinner, 
  FaDollarSign,
  FaTimesCircle,
  FaCoins,
  FaSignOutAlt,
  FaFileExcel
} from "react-icons/fa";
import { getOrders, updateOrderStatus, updatePaymentStatus } from '../../Services/api';
import { toast, Toaster } from 'react-hot-toast';

function OrdersAdminPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getOrders();
      const data = response.data.data || response.data || [];
      setOrders(data);
    } catch (err) {
      console.error("Gagal mengambil data pesanan:", err);
      setError("Gagal memuat data pesanan. Silakan pastikan server backend berjalan.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleExportExcel = () => {
    const token = localStorage.getItem('token');
    const exportUrl = `http://localhost:5000/api/orders/export?token=${token}`;
    window.open(exportUrl, '_blank');
  };

  // Handle update status pesanan
  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      toast.success(`Status pesanan berhasil diperbarui menjadi ${newStatus}`);
      fetchOrders(); // Reload data
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Gagal memperbarui status pesanan");
    }
  };

  // Handle update status pembayaran
  const handleUpdatePayment = async (orderId, newPaymentStatus) => {
    try {
      await updatePaymentStatus(orderId, newPaymentStatus);
      toast.success(`Status pembayaran diperbarui menjadi ${newPaymentStatus}`);
      fetchOrders(); // Reload data
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Gagal memperbarui status pembayaran");
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "pending":
        return { class: "status-pending", icon: <FaSpinner className="animate-spin" />, text: "Menunggu" };
      case "processed":
      case "confirmed":
        return { class: "status-processing", icon: <FaBox />, text: "Diproses" };
      case "shipped":
        return { class: "status-shipped", icon: <FaTruck />, text: "Dikirim" };
      case "completed":
      case "delivered":
        return { class: "status-completed", icon: <FaCheckCircle />, text: "Selesai" };
      case "cancelled":
        return { class: "status-cancelled", icon: <FaTimesCircle />, text: "Batal" };
      default:
        return { class: "status-pending", icon: <FaSpinner />, text: status };
    }
  };

  const getPaymentStatusBadge = (status) => {
    if (status === 'paid') {
      return { class: "pay-paid", text: "Lunas" };
    }
    return { class: "pay-unpaid", text: "Belum Bayar" };
  };

  const formatPrice = (price) => {
    const numericPrice = Number(price);
    if (isNaN(numericPrice) || numericPrice === 0) return 'Rp 0';
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(numericPrice);
  };

  // Stats
  const totalOrders = orders.length;
  const totalRevenue = orders
    .filter(o => o.paymentStatus === 'paid' && o.status !== 'cancelled')
    .reduce((sum, order) => sum + (Number(order.totalPrice) || 0), 0);
    
  const pendingCount = orders.filter(o => o.status === "pending").length;
  const processingCount = orders.filter(o => o.status === "processed" || o.status === "confirmed").length;
  const shippedCount = orders.filter(o => o.status === "shipped").length;
  const completedCount = orders.filter(o => o.status === "completed" || o.status === "delivered").length;

  return (
    <div className="admin-layout-wrapper">
      <Toaster position="top-right" />

      {/* ================= SIDEBAR HIJAU (Kiri) ================= */}
      <aside className="admin-sidebar">
        <div className="sidebar-brand">
          <h3>Farm<span>Store</span></h3>
          <p>Admin Dashboard</p>
        </div>

        <nav className="sidebar-menu">
          <Link to="/admin" className="menu-item">
            <FaTachometerAlt />
            <span>Dashboard</span>
          </Link>
          <Link to="/admin/products" className="menu-item">
            <FaPaw />
            <span>Data Hewan</span>
          </Link>
          <Link to="/admin/orders" className="menu-item active">
            <FaShoppingCart />
            <span>Pesanan</span>
          </Link>
          <Link to="/admin/customers" className="menu-item">
            <FaUsers />
            <span>Pelanggan</span>
          </Link>
        </nav>
        <div className="sidebar-footer">
          <button onClick={handleLogout} className="btn-logout">
            <FaSignOutAlt />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* ================= KONTEN UTAMA (Kanan) ================= */}
      <div className="orders-container">
        
        {/* Header Section */}
        <div className="orders-header">
          <div className="header-icon">
            <FaShoppingCart />
          </div>
          <div>
            <h2>Manajemen Pesanan</h2>
            <p>Pantau dan kelola pesanan masuk, lakukan validasi pembayaran, serta update status pengiriman ternak</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="stats-cards">
          <div className="stat-card">
            <div className="stat-icon blue">
              <FaShoppingCart />
            </div>
            <div className="stat-info">
              <h4>Total Pesanan</h4>
              <div className="stat-number">{totalOrders}</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon orange">
              <FaBox />
            </div>
            <div className="stat-info">
              <h4>Diproses</h4>
              <div className="stat-number">{processingCount}</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon purple">
              <FaTruck />
            </div>
            <div className="stat-info">
              <h4>Dikirim</h4>
              <div className="stat-number">{shippedCount}</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green">
              <FaCheckCircle />
            </div>
            <div className="stat-info">
              <h4>Selesai</h4>
              <div className="stat-number">{completedCount}</div>
            </div>
          </div>
        </div>

        {/* Revenue Card */}
        <div className="revenue-card">
          <div className="revenue-icon">
            <FaCoins />
          </div>
          <div className="revenue-info">
            <h4>Total Pendapatan Terverifikasi (Lunas)</h4>
            <div className="revenue-amount">{formatPrice(totalRevenue)}</div>
          </div>
        </div>

        {/* Tabel Pesanan */}
        <div className="card">
          <div className="card-header">
            <h3>
              <FaShoppingCart /> Daftar Transaksi Masuk
            </h3>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="btn-export-excel" onClick={handleExportExcel}>
                <FaFileExcel /> Export Excel
              </button>
              <button className="btn-refresh" onClick={fetchOrders} disabled={loading}>
                {loading ? "Memuat..." : "Refresh Data"}
              </button>
            </div>
          </div>

          {/* Loading State */}
          {loading && orders.length === 0 && (
            <div className="loading-state">
              <FaSpinner className="animate-spin text-emerald-800 text-3xl mb-2" />
              <p>Menyelaraskan data transaksi...</p>
            </div>
          )}

          {/* Error State */}
          {error && !loading && (
            <div className="error-state">
              <p>⚠️ {error}</p>
              <button className="btn-retry" onClick={fetchOrders}>Coba Lagi</button>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && orders.length === 0 && (
            <div className="empty-state">
              <p>📦 Belum ada pesanan masuk di database.</p>
            </div>
          )}

          {/* Table */}
          {!loading && !error && orders.length > 0 && (
            <div className="table-responsive">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>Invoice / ID</th>
                    <th>Pembeli</th>
                    <th>Detail Ternak</th>
                    <th>Jumlah</th>
                    <th>Total Bayar</th>
                    <th>Tanggal</th>
                    <th>Pembayaran</th>
                    <th>Status Pesanan</th>
                    <th>Aksi Pengelola</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => {
                    const statusBadge = getStatusBadge(order.status);
                    const payBadge = getPaymentStatusBadge(order.paymentStatus);
                    const orderDate = order.createdAt ? new Date(order.createdAt).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    }) : '-';
                    
                    const imageSrc = order.product?.image 
                      ? (order.product.image.startsWith("http") ? order.product.image : `http://localhost:5000${order.product.image}`) 
                      : "https://placehold.co/80x80?text=Ternak";

                    return (
                      <tr key={order.id}>
                        <td className="order-id">
                          <span className="invoice-txt">{order.invoiceNumber || `INV-${order.id}`}</span>
                          <span className="id-sub">ID: #{order.id}</span>
                        </td>
                        <td>
                          <div className="customer-name">
                            <div className="avatar">
                              {order.user?.fullname ? order.user.fullname.charAt(0).toUpperCase() : '?'}
                            </div>
                            <div className="cust-info">
                              <span className="cust-name">{order.user?.fullname || order.user?.username || 'Tamu'}</span>
                              <span className="cust-phone">{order.user?.phone || '-'}</span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="product-cell">
                            {order.product?.image ? (
                              <img 
                                src={imageSrc} 
                                alt={order.product?.name} 
                                className="product-thumb" 
                                onError={(e) => {
                                  e.target.style.display = 'none';
                                  e.target.nextSibling.style.display = 'flex';
                                }}
                              />
                            ) : null}
                            <div className="product-thumb-placeholder" style={{ display: order.product?.image ? 'none' : 'flex' }}>
                              {order.product?.name ? order.product.name.charAt(0).toUpperCase() : 'T'}
                            </div>
                            <span className="product-title">{order.product?.name || 'Produk Tidak Ditemukan'}</span>
                          </div>
                        </td>
                        <td className="qty">{order.quantity} ekor</td>
                        <td className="total">{formatPrice(order.totalPrice)}</td>
                        <td className="date-txt">{orderDate}</td>
                        <td>
                          <span className={`pay-badge ${payBadge.class}`}>
                            {payBadge.text}
                          </span>
                        </td>
                        <td>
                          <span className={`status-badge ${statusBadge.class}`}>
                            {statusBadge.icon} {statusBadge.text}
                          </span>
                        </td>
                        <td>
                          <div className="action-panel">
                            
                            {/* Update Status Aksi */}
                             {order.status === 'pending' && (
                              <button 
                                className="btn-action-status process"
                                onClick={() => handleUpdateStatus(order.id, 'confirmed')}
                              >
                                Proses
                              </button>
                            )}
                            {(order.status === 'processed' || order.status === 'confirmed') && (
                              <button 
                                className="btn-action-status ship"
                                onClick={() => handleUpdateStatus(order.id, 'shipped')}
                              >
                                Kirim
                              </button>
                            )}
                            {order.status === 'shipped' && (
                              <button 
                                className="btn-action-status complete"
                                onClick={() => handleUpdateStatus(order.id, 'delivered')}
                              >
                                Selesai
                              </button>
                            )}
                            
                            {/* Verifikasi Pembayaran */}
                            {order.paymentStatus === 'unpaid' && order.status !== 'cancelled' && (
                              <button 
                                className="btn-action-pay"
                                onClick={() => handleUpdatePayment(order.id, 'paid')}
                              >
                                Set Lunas
                              </button>
                            )}

                            {/* Tombol Cancel */}
                            {order.status !== 'completed' && order.status !== 'delivered' && order.status !== 'cancelled' && (
                              <button 
                                className="btn-action-cancel"
                                onClick={() => handleUpdateStatus(order.id, 'cancelled')}
                                title="Batalkan Pesanan"
                              >
                                Batalkan
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .admin-layout-wrapper {
          display: flex;
          min-height: 100vh;
          background-color: #f8fafc;
          width: 100%;
        }

        /* Sidebar Styles */
        .admin-sidebar {
          width: 256px;
          background-color: #1b3d2b;
          color: white;
          display: flex;
          flex-direction: column;
          position: fixed;
          height: 100vh;
          box-shadow: 4px 0 15px rgba(0,0,0,0.05);
          z-index: 20;
        }
        .sidebar-footer {
          padding: 24px;
          border-top: 1px solid rgba(16, 185, 129, 0.15);
        }
        .btn-logout {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          padding: 12px 16px;
          border-radius: 12px;
          font-size: 0.875rem;
          font-weight: 600;
          color: rgba(239, 68, 68, 0.85);
          background: none;
          border: none;
          cursor: pointer;
          transition: all 0.2s;
          text-align: left;
        }
        .btn-logout:hover {
          background-color: rgba(239, 68, 68, 0.15);
          color: #f87171;
        }
        .sidebar-brand {
          padding: 24px;
          border-bottom: 1px solid rgba(16, 185, 129, 0.15);
        }
        .sidebar-brand h3 {
          margin: 0;
          font-size: 1.5rem;
          font-weight: 900;
          letter-spacing: 0.05em;
        }
        .sidebar-brand h3 span {
          color: #34d399;
        }
        .sidebar-brand p {
          margin: 2px 0 0 0;
          font-size: 0.75rem;
          color: rgba(110, 231, 183, 0.7);
          text-transform: uppercase;
          letter-spacing: 0.1em;
        }
        .sidebar-menu {
          flex: 1;
          padding: 24px 16px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .menu-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          border-radius: 12px;
          font-size: 0.875rem;
          font-weight: 600;
          color: rgba(167, 243, 208, 0.75);
          text-decoration: none;
          transition: all 0.2s;
        }
        .menu-item:hover {
          background-color: rgba(6, 78, 59, 0.3);
          color: white;
        }
        .menu-item.active {
          background-color: rgba(6, 78, 59, 0.6);
          color: white;
        }
        .menu-item svg {
          font-size: 1.1rem;
        }
        .menu-item.active svg {
          color: #34d399;
        }

        /* Container Layout */
        .orders-container {
          flex: 1;
          margin-left: 256px;
          padding: 32px;
          min-width: 0;
        }

        /* Header */
        .orders-header {
          display: flex;
          align-items: center;
          gap: 16px;
          margin-bottom: 28px;
          background: linear-gradient(135deg, #1b3d2b 0%, #0c2014 100%);
          padding: 28px;
          border-radius: 24px;
          color: white;
          box-shadow: 0 10px 20px rgba(27, 61, 43, 0.1);
        }
        .header-icon {
          background: rgba(255,255,255,0.15);
          width: 56px;
          height: 56px;
          border-radius: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
        }
        .orders-header h2 {
          margin: 0 0 4px 0;
          font-size: 1.75rem;
          font-weight: 800;
        }
        .orders-header p {
          margin: 0;
          opacity: 0.8;
          font-size: 0.875rem;
        }

        /* Stats Cards */
        .stats-cards {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 20px;
          margin-bottom: 20px;
        }
        .stat-card {
          background: white;
          border-radius: 20px;
          padding: 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          box-shadow: 0 1px 3px rgba(0,0,0,0.02), 0 4px 12px rgba(0,0,0,0.03);
          border: 1px solid #f1f5f9;
          transition: transform 0.2s;
        }
        .stat-card:hover {
          transform: translateY(-2px);
        }
        .stat-icon {
          width: 48px;
          height: 48px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
          color: white;
        }
        .stat-icon.blue { background: linear-gradient(135deg, #0284c7 0%, #0369a1 100%); }
        .stat-icon.green { background: linear-gradient(135deg, #10b981 0%, #047857 100%); }
        .stat-icon.orange { background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); }
        .stat-icon.purple { background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); }
        
        .stat-info h4 {
          margin: 0 0 4px 0;
          font-size: 0.775rem;
          font-weight: 700;
          color: #64748b;
          text-transform: uppercase;
        }
        .stat-number {
          font-size: 1.5rem;
          font-weight: 900;
          color: #0f172a;
        }

        /* Revenue Card */
        .revenue-card {
          background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%);
          border-radius: 20px;
          padding: 22px 28px;
          display: flex;
          align-items: center;
          gap: 20px;
          margin-bottom: 28px;
          border: 1px solid #a7f3d0;
        }
        .revenue-icon {
          font-size: 32px;
          color: #059669;
          background: white;
          width: 56px;
          height: 56px;
          border-radius: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);
        }
        .revenue-info h4 {
          margin: 0 0 4px 0;
          font-size: 0.8rem;
          font-weight: 700;
          color: #065f46;
          text-transform: uppercase;
        }
        .revenue-amount {
          font-size: 1.8rem;
          font-weight: 900;
          color: #047857;
        }

        /* Card */
        .card {
          background: white;
          border-radius: 24px;
          padding: 28px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.02);
          border: 1px solid #f1f5f9;
        }
        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
        }
        .card-header h3 {
          margin: 0;
          font-size: 1.25rem;
          font-weight: 800;
          display: flex;
          align-items: center;
          gap: 10px;
          color: #0f172a;
        }
        .btn-export-excel {
          background: #10b981;
          color: white;
          border: none;
          padding: 10px 22px;
          border-radius: 40px;
          font-weight: 700;
          font-size: 0.85rem;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .btn-export-excel:hover {
          background: #059669;
        }
        .btn-refresh {
          background: #f1f5f9;
          color: #475569;
          border: none;
          padding: 10px 22px;
          border-radius: 40px;
          font-weight: 700;
          font-size: 0.85rem;
          cursor: pointer;
          transition: all 0.2s;
        }
        .btn-refresh:hover:not(:disabled) {
          background: #e2e8f0;
          color: #0f172a;
        }

        /* States */
        .loading-state, .error-state, .empty-state {
          text-align: center;
          padding: 56px 20px;
          color: #94a3b8;
        }
        .btn-retry {
          background: #1b3d2b;
          color: white;
          border: none;
          padding: 8px 20px;
          border-radius: 40px;
          font-weight: 700;
          margin-top: 12px;
          cursor: pointer;
        }
        .animate-spin {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        /* Table */
        .table-responsive {
          overflow-x: auto;
          border-radius: 16px;
          border: 1px solid #f1f5f9;
        }
        .orders-table {
          width: 100%;
          border-collapse: collapse;
        }
        .orders-table th,
        .orders-table td {
          padding: 16px 20px;
          text-align: left;
          border-bottom: 1px solid #f1f5f9;
          vertical-align: middle;
        }
        .orders-table th {
          background: #f8fafc;
          font-weight: 700;
          font-size: 0.8rem;
          text-transform: uppercase;
          color: #64748b;
        }
        .orders-table tbody tr:hover {
          background: #f8fafc;
        }
        .order-id {
          display: flex;
          flex-direction: column;
        }
        .invoice-txt {
          font-weight: 700;
          color: #0f172a;
          font-size: 0.875rem;
        }
        .id-sub {
          font-size: 0.75rem;
          color: #94a3b8;
          margin-top: 2px;
        }
        .customer-name {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .avatar {
          width: 38px;
          height: 38px;
          background: #e8f5e9;
          color: #1b3d2b;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          font-size: 14px;
          border: 1px solid #a7f3d0;
        }
        .cust-info {
          display: flex;
          flex-direction: column;
        }
        .cust-name {
          font-weight: 700;
          color: #0f172a;
          font-size: 0.875rem;
        }
        .cust-phone {
          font-size: 0.75rem;
          color: #94a3b8;
        }
        .product-cell {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .product-thumb {
          width: 40px;
          height: 40px;
          object-fit: cover;
          border-radius: 10px;
          border: 1px solid #e2e8f0;
        }
        .product-thumb-placeholder {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          background: linear-gradient(135deg, #1b3d2b 0%, #0c2014 100%);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 950;
          font-size: 0.95rem;
          flex-shrink: 0;
        }
        .product-title {
          font-weight: 700;
          color: #0f172a;
          font-size: 0.875rem;
        }
        .qty {
          font-weight: 600;
          color: #475569;
        }
        .total {
          font-weight: 800;
          color: #1b3d2b;
          font-size: 0.925rem;
        }
        .date-txt {
          font-size: 0.825rem;
          color: #64748b;
        }
        
        /* Badges */
        .pay-badge {
          display: inline-block;
          padding: 6px 12px;
          border-radius: 30px;
          font-size: 0.725rem;
          font-weight: 700;
        }
        .pay-paid {
          background: #d1fae5;
          color: #065f46;
        }
        .pay-unpaid {
          background: #fee2e2;
          color: #991b1b;
        }

        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 14px;
          border-radius: 30px;
          font-size: 0.725rem;
          font-weight: 700;
        }
        .status-pending { background: #fef3c7; color: #92400e; }
        .status-processing { background: #e0f2fe; color: #075985; }
        .status-shipped { background: #f3e8ff; color: #6b21a8; }
        .status-completed { background: #d1fae5; color: #065f46; }
        .status-cancelled { background: #f1f5f9; color: #475569; }

        /* Actions panel */
        .action-panel {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-wrap: wrap;
        }
        .btn-action-status, .btn-action-pay, .btn-action-cancel {
          border: none;
          padding: 6px 14px;
          border-radius: 30px;
          font-size: 0.725rem;
          font-weight: 800;
          cursor: pointer;
          transition: all 0.2s;
        }
        
        .btn-action-status.process { background: #0284c7; color: white; }
        .btn-action-status.process:hover { background: #0369a1; }
        
        .btn-action-status.ship { background: #8b5cf6; color: white; }
        .btn-action-status.ship:hover { background: #7c3aed; }
        
        .btn-action-status.complete { background: #10b981; color: white; }
        .btn-action-status.complete:hover { background: #059669; }

        .btn-action-pay { background: #eab308; color: #854d0e; }
        .btn-action-pay:hover { background: #ca8a04; }

        .btn-action-cancel { background: #f1f5f9; color: #ef4444; }
        .btn-action-cancel:hover { background: #fee2e2; }
      `}</style>
    </div>
  );
}

export default OrdersAdminPage;