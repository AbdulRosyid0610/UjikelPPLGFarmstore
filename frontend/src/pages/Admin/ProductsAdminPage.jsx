import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { 
  FaPlus, 
  FaEdit, 
  FaTrash, 
  FaPaw, 
  FaSearch, 
  FaFilter, 
  FaBox, 
  FaTag, 
  FaDollarSign, 
  FaTachometerAlt, 
  FaShoppingCart, 
  FaUsers,
  FaSpinner,
  FaSignOutAlt,
  FaFileExcel
} from "react-icons/fa";
import { getProducts, deleteProduct, getCategories } from "../../Services/api";
import ProductModal from "./ProductModal";
import { toast, Toaster } from "react-hot-toast";

const ProductsAdminPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([{ id: "", name: "Semua", slug: "semua" }]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(null); // berisi data product jika edit, null jika tambah baru
  
  // Search & Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua");

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleExportExcel = () => {
    const token = localStorage.getItem('token');
    const exportUrl = `http://localhost:5000/api/products/export?token=${token}`;
    window.open(exportUrl, '_blank');
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        getProducts(),
        getCategories()
      ]);
      
      const productsData = productsRes?.data?.data || productsRes?.data || [];
      const categoriesData = categoriesRes?.data?.data || categoriesRes?.data || [];

      setProducts(Array.isArray(productsData) ? productsData : []);
      
      // Susun list filter kategori (Semua + kategori dari DB)
      const parsedCategories = [{ id: "", name: "Semua", slug: "semua" }];
      if (Array.isArray(categoriesData)) {
        categoriesData.forEach(cat => parsedCategories.push(cat));
      }
      setCategories(parsedCategories);
    } catch (err) {
      console.error(err);
      setError("Gagal memuat data dari server. Pastikan backend aktif.");
      toast.error("Gagal menyinkronkan data.");
    } finally {
      setLoading(false);
    }
  };

  // Hapus produk
  const handleDelete = async (id) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus hewan ternak ini?")) {
      try {
        await deleteProduct(id);
        toast.success("Hewan ternak berhasil dihapus.");
        fetchData(); // Refresh list setelah delete
      } catch (err) {
        console.error(err);
        toast.error(err.response?.data?.message || "Gagal menghapus produk.");
      }
    }
  };

  // Buka modal untuk tambah
  const handleOpenAddModal = () => {
    setCurrentProduct(null);
    setShowModal(true);
  };

  // Buka modal untuk edit
  const handleOpenEditModal = (product) => {
    setCurrentProduct(product);
    setShowModal(true);
  };

  // Filter logika di client-side
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "Semua" || (product.category && product.category.name === selectedCategory);
    return matchesSearch && matchesCategory;
  });

  // Statistik Dinamis
  const totalProducts = products.length;
  // Menghitung jumlah kategori unik dari produk yang terdaftar
  const totalCategoriesCount = categories.filter(c => c.name !== "Semua").length;
  const totalStock = products.reduce((sum, p) => sum + (p.stock || 0), 0);
  
  // Mencari harga termurah secara aman
  const cheapestPrice = products.length > 0 
    ? Math.min(...products.map(p => Number(p.price) || 0)) 
    : 0;

  // Format rupiah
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

  if (loading && products.length === 0) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen bg-slate-100 w-full">
        <FaSpinner className="animate-spin text-emerald-800 text-4xl mb-4" />
        <p className="text-slate-600 font-medium">Sinkronisasi data hewan ternak...</p>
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
          <Link to="/admin/products" className="menu-item active">
            <FaPaw />
            <span>Data Hewan</span>
          </Link>
          <Link to="/admin/orders" className="menu-item">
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
      <div className="products-container">
        
        {/* Header Section */}
        <div className="products-header">
          <div className="header-icon">
            <FaPaw />
          </div>
          <div>
            <h2>Manajemen Hewan Ternak</h2>
            <p>Kelola data hewan ternak, stok, harga jual, serta unggah foto ternak langsung ke database</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="stats-cards">
          <div className="stat-card">
            <div className="stat-icon green">
              <FaPaw />
            </div>
            <div className="stat-info">
              <h4>Total Hewan</h4>
              <div className="stat-number">{totalProducts}</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon blue">
              <FaTag />
            </div>
            <div className="stat-info">
              <h4>Kategori</h4>
              <div className="stat-number">{totalCategoriesCount}</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon orange">
              <FaBox />
            </div>
            <div className="stat-info">
              <h4>Total Stok</h4>
              <div className="stat-number">{totalStock}</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon purple">
              <FaDollarSign />
            </div>
            <div className="stat-info">
              <h4>Termurah</h4>
              <div className="stat-number">{formatPrice(cheapestPrice)}</div>
            </div>
          </div>
        </div>

        {/* Main Card */}
        <div className="card">
          <div className="card-header">
            <h3>
              <FaPaw /> Daftar Hewan Ternak
            </h3>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="btn-export-excel" onClick={handleExportExcel}>
                <FaFileExcel /> Export Excel
              </button>
              <button className="btn-add" onClick={handleOpenAddModal}>
                <FaPlus /> Tambah Hewan
              </button>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="filter-bar">
            <div className="search-box">
              <FaSearch className="search-icon" />
              <input
                type="text"
                placeholder="Cari hewan ternak..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="category-filter">
              <FaFilter className="filter-icon" />
              <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
                {categories.map(cat => (
                  <option key={cat.id || cat.name} value={cat.name}>{cat.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="table-responsive">
            <table className="products-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Hewan</th>
                  <th>Kategori</th>
                  <th>Harga</th>
                  <th>Stok</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => {
                  const imageSrc = product.image 
                    ? (product.image.startsWith("http") ? product.image : `http://localhost:5000${product.image}`) 
                    : "https://placehold.co/100x100?text=No+Image";
                    
                  return (
                    <tr key={product.id}>
                      <td className="product-id">#{product.id}</td>
                      <td>
                        <div className="product-name">
                          {product.image ? (
                            <img 
                              src={imageSrc} 
                              alt={product.name} 
                              className="product-avatar" 
                              onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.nextSibling.style.display = 'flex';
                              }}
                            />
                          ) : null}
                          <div className="product-avatar-placeholder" style={{ display: product.image ? 'none' : 'flex' }}>
                            {product.name ? product.name.charAt(0).toUpperCase() : 'P'}
                          </div>
                          <div className="product-details">
                            <span className="name-txt">{product.name}</span>
                            {product.weight && <span className="specs-txt">{product.weight} kg • {product.age || "-"}</span>}
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`category-badge ${product.category?.slug || 'umum'}`}>
                          {product.category?.name || "Umum"}
                        </span>
                      </td>
                      <td className="price">{formatPrice(product.price)}</td>
                      <td>
                        <span className={`stock-badge ${product.stock < 5 ? 'low' : 'normal'}`}>
                          {product.stock} ekor
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button 
                            className="action-btn edit" 
                            title="Edit"
                            onClick={() => handleOpenEditModal(product)}
                          >
                            <FaEdit />
                          </button>
                          <button 
                            className="action-btn delete" 
                            title="Hapus" 
                            onClick={() => handleDelete(product.id)}
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            
            {filteredProducts.length === 0 && (
              <div className="empty-state">
                <FaPaw size={48} color="#ccc" className="mb-2" />
                <p>Tidak ada data hewan ditemukan</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal Tambah/Edit */}
      {showModal && (
        <ProductModal 
          product={currentProduct}
          categories={categories}
          closeModal={() => {
            setShowModal(false);
            setCurrentProduct(null);
          }} 
          onSave={fetchData}
        />
      )}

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
        .mb-2 {
          margin-bottom: 0.5rem;
        }
        .text-slate-600 {
          color: #475569;
        }
        .font-medium {
          font-weight: 500;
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
          box-shadow: inset 0 2px 4px rgba(0,0,0,0.05);
        }
        .menu-item svg {
          font-size: 1.1rem;
        }
        .menu-item.active svg {
          color: #34d399;
        }

        /* Container & Content Layout */
        .products-container {
          flex: 1;
          margin-left: 256px;
          padding: 32px;
          min-width: 0;
        }

        /* Header */
        .products-header {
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
        .products-header h2 {
          margin: 0 0 4px 0;
          font-size: 1.75rem;
          font-weight: 800;
          letter-spacing: -0.02em;
        }
        .products-header p {
          margin: 0;
          opacity: 0.8;
          font-size: 0.875rem;
        }

        /* Stats Cards */
        .stats-cards {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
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
          transition: all 0.2s;
        }
        .stat-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 10px 25px rgba(0,0,0,0.08);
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
        .stat-icon.green { background: linear-gradient(135deg, #1b3d2b 0%, #10271b 100%); }
        .stat-icon.blue { background: linear-gradient(135deg, #0284c7 0%, #0369a1 100%); }
        .stat-icon.orange { background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); }
        .stat-icon.purple { background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); }
        
        .stat-info h4 {
          margin: 0 0 4px 0;
          font-size: 0.775rem;
          font-weight: 700;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.05em;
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
          flex-wrap: wrap;
          gap: 12px;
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
          padding: 12px 24px;
          border-radius: 40px;
          font-weight: 700;
          font-size: 0.875rem;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          gap: 8px;
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.15);
        }
        .btn-export-excel:hover {
          background: #059669;
          transform: translateY(-1px);
        }
        .btn-add {
          background: #1b3d2b;
          color: white;
          border: none;
          padding: 12px 24px;
          border-radius: 40px;
          font-weight: 700;
          font-size: 0.875rem;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          gap: 8px;
          box-shadow: 0 4px 12px rgba(27, 61, 43, 0.15);
        }
        .btn-add:hover {
          background: #122c1f;
          transform: translateY(-1px);
        }

        /* Filter Bar */
        .filter-bar {
          display: flex;
          gap: 16px;
          margin-bottom: 24px;
          flex-wrap: wrap;
        }
        .search-box {
          flex: 1;
          position: relative;
        }
        .search-icon {
          position: absolute;
          left: 16px;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
        }
        .search-box input {
          width: 100%;
          padding: 12px 16px 12px 46px;
          border: 1px solid #e2e8f0;
          border-radius: 40px;
          font-size: 0.9rem;
          color: #0f172a;
          transition: all 0.2s;
        }
        .search-box input:focus {
          outline: none;
          border-color: #1b3d2b;
          box-shadow: 0 0 0 3px rgba(27,61,43,0.06);
        }
        .category-filter {
          position: relative;
        }
        .filter-icon {
          position: absolute;
          left: 16px;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
          pointer-events: none;
        }
        .category-filter select {
          padding: 12px 36px 12px 46px;
          border: 1px solid #e2e8f0;
          border-radius: 40px;
          font-size: 0.9rem;
          background: white;
          color: #0f172a;
          cursor: pointer;
          appearance: none;
          min-width: 140px;
        }
        .category-filter select:focus {
          outline: none;
          border-color: #1b3d2b;
        }

        /* Table */
        .table-responsive {
          overflow-x: auto;
          border-radius: 16px;
          border: 1px solid #f1f5f9;
        }
        .products-table {
          width: 100%;
          border-collapse: collapse;
        }
        .products-table th,
        .products-table td {
          padding: 16px 20px;
          text-align: left;
          border-bottom: 1px solid #f1f5f9;
        }
        .products-table th {
          background: #f8fafc;
          font-weight: 700;
          font-size: 0.8rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: #64748b;
        }
        .products-table tbody tr:hover {
          background: #f8fafc;
        }
        .product-id {
          font-weight: 700;
          color: #64748b;
          font-size: 0.875rem;
        }
        .product-name {
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .product-avatar {
          width: 48px;
          height: 48px;
          border-radius: 14px;
          object-fit: cover;
          border: 1px solid #e2e8f0;
        }
        .product-avatar-placeholder {
          width: 48px;
          height: 48px;
          border-radius: 14px;
          background: linear-gradient(135deg, #1b3d2b 0%, #0c2014 100%);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 900;
          font-size: 1.1rem;
          flex-shrink: 0;
        }
        .product-details {
          display: flex;
          flex-direction: column;
        }
        .name-txt {
          font-weight: 700;
          color: #0f172a;
          font-size: 0.925rem;
        }
        .specs-txt {
          font-size: 0.75rem;
          color: #64748b;
          margin-top: 2px;
        }
        .price {
          font-weight: 800;
          color: #1b3d2b;
          font-size: 0.95rem;
        }
        .category-badge {
          display: inline-block;
          padding: 6px 14px;
          border-radius: 30px;
          font-size: 0.725rem;
          font-weight: 700;
          text-transform: capitalize;
        }
        .category-badge.sapi { background: #e8f5e9; color: #1b3d2b; }
        .category-badge.kambing { background: #fff3e0; color: #ea580c; }
        .category-badge.domba { background: #e0f2fe; color: #0369a1; }
        .category-badge.ayam { background: #f3e8ff; color: #7c3aed; }
        .category-badge.bebek { background: #fce7f3; color: #db2777; }
        .category-badge.umum { background: #f1f5f9; color: #475569; }
        
        .stock-badge {
          display: inline-block;
          padding: 5px 12px;
          border-radius: 30px;
          font-size: 0.725rem;
          font-weight: 700;
        }
        .stock-badge.normal { background: #e2f0d9; color: #385723; }
        .stock-badge.low { background: #ffebeb; color: #c00000; }
        
        .action-buttons {
          display: flex;
          gap: 8px;
        }
        .action-btn {
          width: 36px;
          height: 36px;
          border-radius: 12px;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
          font-size: 14px;
        }
        .action-btn.edit {
          background: #f1f5f9;
          color: #475569;
        }
        .action-btn.edit:hover {
          background: #1b3d2b;
          color: white;
        }
        .action-btn.delete {
          background: #fff1f2;
          color: #e11d48;
        }
        .action-btn.delete:hover {
          background: #e11d48;
          color: white;
        }
        .empty-state {
          text-align: center;
          padding: 56px 20px;
          color: #94a3b8;
        }
      `}</style>
    </div>
  );
};

export default ProductsAdminPage;