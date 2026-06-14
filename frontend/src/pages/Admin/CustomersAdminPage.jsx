import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { 
  FaUsers, 
  FaPhone, 
  FaEnvelope, 
  FaShoppingCart, 
  FaTachometerAlt, 
  FaPaw,
  FaMapMarkerAlt,
  FaCoins,
  FaSpinner,
  FaSignOutAlt
} from "react-icons/fa";
import { getCustomers, getOrders } from '../../Services/api';
import { toast, Toaster } from "react-hot-toast";

const CustomersAdminPage = () => {
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [customersRes, ordersRes] = await Promise.all([
        getCustomers(),
        getOrders()
      ]);

      const customersData = customersRes?.data?.data || customersRes?.data || [];
      const ordersData = ordersRes?.data?.data || ordersRes?.data || [];

      setCustomers(Array.isArray(customersData) ? customersData : []);
      setOrders(Array.isArray(ordersData) ? ordersData : []);
    } catch (err) {
      console.error(err);
      setError("Gagal memuat data pelanggan. Pastikan server backend Anda aktif.");
      toast.error("Gagal menyelaraskan data pelanggan.");
    } finally {
      setLoading(false);
    }
  };

  const getCustomerStats = (userId) => {
    const customerOrders = orders.filter(o => o.userId === userId && o.status !== 'cancelled');
    const totalOrders = customerOrders.length;
    const totalSpent = customerOrders.reduce((sum, o) => sum + (Number(o.totalPrice) || 0), 0);
    return { totalOrders, totalSpent };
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

  const totalCustomers = customers.length;
  const totalOrdersCount = orders.filter(o => o.status !== 'cancelled').length;

  if (loading && customers.length === 0) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen bg-slate-100 w-full">
        <FaSpinner className="animate-spin text-emerald-800 text-4xl mb-4" />
        <p className="text-slate-600 font-medium">Sinkronisasi data pelanggan...</p>
      </div>
    );
  }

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
          <Link to="/admin/orders" className="menu-item">
            <FaShoppingCart />
            <span>Pesanan</span>
          </Link>
          <Link to="/admin/customers" className="menu-item active">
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
      <div className="customers-container">
        {/* Header Section */}
        <div className="customers-header">
          <div className="header-icon">
            <FaUsers />
          </div>
          <div>
            <h2>Data Pelanggan</h2>
            <p>Kelola dan pantau data akun pembeli, riwayat pembelian, serta informasi kontak pelanggan aktif</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="stats-cards">
          <div className="stat-card">
            <div className="stat-icon purple">
              <FaUsers />
            </div>
            <div className="stat-info">
              <h4>Total Pelanggan</h4>
              <div className="stat-number">{totalCustomers}</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green">
              <FaShoppingCart />
            </div>
            <div className="stat-info">
              <h4>Transaksi Sukses</h4>
              <div className="stat-number">{totalOrdersCount}</div>
            </div>
          </div>
        </div>

        {/* Tabel Pelanggan */}
        <div className="card">
          <div className="card-header">
            <h3>
              <FaUsers /> Daftar Pelanggan Aktif
            </h3>
            <button className="btn-refresh" onClick={fetchData} disabled={loading}>
              {loading ? "Memuat..." : "Refresh Data"}
            </button>
          </div>

          {error && !loading && (
            <div className="error-state">
              <p>⚠️ {error}</p>
              <button className="btn-retry" onClick={fetchData}>Coba Lagi</button>
            </div>
          )}

          {!loading && !error && customers.length === 0 && (
            <div className="empty-state">
              <p>👥 Belum ada akun pelanggan terdaftar di database.</p>
            </div>
          )}

          {!loading && !error && customers.length > 0 && (
            <div className="table-responsive">
              <table className="customer-table">
                <thead>
                  <tr>
                    <th>No</th>
                    <th>Informasi Pelanggan</th>
                    <th>Kontak</th>
                    <th>Alamat Pengiriman</th>
                    <th>Jumlah Belanja</th>
                    <th>Total Transaksi</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((customer, index) => {
                    const { totalOrders, totalSpent } = getCustomerStats(customer.id);
                    
                    return (
                      <tr key={customer.id}>
                        <td>{index + 1}</td>
                        <td>
                          <div className="customer-name">
                            <div className="avatar">
                              {customer.fullname ? customer.fullname.charAt(0).toUpperCase() : '?'}
                            </div>
                            <div className="cust-details">
                              <span className="fullname-txt">{customer.fullname || 'Tamu'}</span>
                              <span className="username-txt">@{customer.username}</span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="contact-cell">
                            <span className="contact-item"><FaEnvelope className="table-icon" /> {customer.email}</span>
                            <span className="contact-item"><FaPhone className="table-icon" /> {customer.phone || '-'}</span>
                          </div>
                        </td>
                        <td>
                          <span className="address-txt">
                            <FaMapMarkerAlt className="table-icon" /> {customer.address || 'Alamat Belum Diisi'}
                          </span>
                        </td>
                        <td>
                          <span className={`order-badge ${totalOrders > 0 ? 'active' : 'inactive'}`}>
                            {totalOrders} kali pesan
                          </span>
                        </td>
                        <td>
                          <span className="spent-txt">
                            {formatPrice(totalSpent)}
                          </span>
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

      {/* CSS Styles */}
      <style>{`
        .admin-layout-wrapper {
          display: flex;
          min-height: 100vh;
          background-color: #f8fafc;
          width: 100%;
        }

        .flex {
          display: flex;
        }
        .flex-col {
          flex-direction: column;
        }
        .justify-center {
          justify-content: center;
        }
        .items-center {
          align-items: center;
        }
        .min-h-screen {
          min-height: 100vh;
        }
        .bg-slate-100 {
          background-color: #f1f5f9;
        }
        .w-full {
          width: 100%;
        }
        .mb-4 {
          margin-bottom: 1rem;
        }
        .animate-spin {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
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

        /* Container Alignment */
        .customers-container {
          flex: 1;
          margin-left: 256px;
          padding: 32px;
          min-width: 0;
        }

        /* Header */
        .customers-header {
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
        .customers-header h2 {
          margin: 0 0 4px 0;
          font-size: 1.75rem;
          font-weight: 800;
        }
        .customers-header p {
          margin: 0;
          opacity: 0.8;
          font-size: 0.875rem;
        }

        /* Stats Cards */
        .stats-cards {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 20px;
          margin-bottom: 28px;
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
        .stat-icon.purple { background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); }
        .stat-icon.green { background: linear-gradient(135deg, #10b981 0%, #047857 100%); }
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

        /* Table */
        .table-responsive {
          overflow-x: auto;
          border-radius: 16px;
          border: 1px solid #f1f5f9;
        }
        .customer-table {
          width: 100%;
          border-collapse: collapse;
        }
        .customer-table th,
        .customer-table td {
          padding: 16px 20px;
          text-align: left;
          border-bottom: 1px solid #f1f5f9;
          vertical-align: middle;
        }
        .customer-table th {
          background: #f8fafc;
          font-weight: 700;
          font-size: 0.8rem;
          text-transform: uppercase;
          color: #64748b;
        }
        .customer-table tbody tr:hover {
          background: #f8fafc;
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
        .cust-details {
          display: flex;
          flex-direction: column;
        }
        .fullname-txt {
          font-weight: 700;
          color: #0f172a;
          font-size: 0.875rem;
        }
        .username-txt {
          font-size: 0.75rem;
          color: #94a3b8;
        }
        .contact-cell {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .contact-item {
          display: flex;
          align-items: center;
          font-size: 0.825rem;
          color: #475569;
        }
        .table-icon {
          margin-right: 6px;
          color: #94a3b8;
          font-size: 12px;
        }
        .address-txt {
          font-size: 0.825rem;
          color: #475569;
          display: flex;
          align-items: center;
        }
        .order-badge {
          display: inline-block;
          padding: 5px 12px;
          border-radius: 30px;
          font-size: 0.725rem;
          font-weight: 700;
        }
        .order-badge.active {
          background: #d1fae5;
          color: #065f46;
        }
        .order-badge.inactive {
          background: #f1f5f9;
          color: #64748b;
        }
        .spent-txt {
          font-weight: 800;
          color: #1b3d2b;
          font-size: 0.875rem;
        }
        
        /* State style */
        .error-state, .empty-state {
          text-align: center;
          padding: 48px;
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
      `}</style>
    </div>
  );
};

export default CustomersAdminPage;