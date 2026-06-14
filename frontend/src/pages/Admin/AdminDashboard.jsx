import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom'; // ✅ 1. TAMBAHKAN IMPORT LINK DI SINI
import { getProducts, getOrders } from '../../Services/api';
import { 
  FaTachometerAlt, 
  FaPaw, 
  FaShoppingCart, 
  FaUsers, 
  FaChartLine, 
  FaUserCircle, 
  FaSignOutAlt 
} from 'react-icons/fa';

const AdminDashboard = () => {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setError('Token tidak ditemukan. Silakan login ulang.');
      setLoading(false);
      return;
    }

    try {
      const savedUser = JSON.parse(localStorage.getItem('user'));
      if (savedUser) setUser(savedUser);
    } catch (e) {
      console.error('Gagal memuat data user profil:', e);
    }

    fetchData();
  }, []);

 const fetchData = async () => {
    try {
      const [productsRes, ordersRes] = await Promise.all([
        getProducts(),
        getOrders()
      ]);
      
      const productsData = productsRes?.data?.data || productsRes?.data || [];
      const ordersData = ordersRes?.data?.data || ordersRes?.data || [];

      setProducts(Array.isArray(productsData) ? productsData : []);
      setOrders(Array.isArray(ordersData) ? ordersData : []);
    } catch (err) {
      console.error('Error detail:', err);
      if (err.response?.status === 401) {
        setError('Sesi login habis. Silakan login ulang.');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      } else if (err.code === 'ERR_NETWORK') {
        setError('Tidak dapat terhubung ke server. Pastikan backend berjalan di port 5000.');
      } else {
        setError(err.message || 'Gagal memuat data');
      }
    } finally {
      // ✅ PERBAIKAN: Ubah 'loading' menjadi 'setLoading'
      setLoading(false); 
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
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

  const totalRevenue = orders.reduce((sum, order) => sum + (Number(order.totalPrice) || 0), 0);
  const uniqueCustomers = [...new Set(orders.map(o => o.userId).filter(Boolean))].length;

  // 📊 MENGHITUNG STATISTIK PENJUALAN DINAMIS PER MINGGU (BULAN INI)
  const getWeeklyStats = () => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    let w1 = 0, w2 = 0, w3 = 0, w4 = 0;

    orders.forEach(order => {
      // Pastikan status order bukan cancelled sebelum dihitung ke pendapatan
      if (order.status === 'cancelled') return;

      const orderDate = new Date(order.orderDate || order.createdAt);
      if (orderDate.getMonth() === currentMonth && orderDate.getFullYear() === currentYear) {
        const date = orderDate.getDate();
        const price = Number(order.totalPrice) || 0;
        if (date >= 1 && date <= 7) w1 += price;
        else if (date >= 8 && date <= 14) w2 += price;
        else if (date >= 15 && date <= 21) w3 += price;
        else if (date >= 22) w4 += price;
      }
    });

    return [w1, w2, w3, w4];
  };

  const weeklyStats = getWeeklyStats();
  const maxWeekly = Math.max(...weeklyStats, 1);


  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen bg-gray-100 w-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-800"></div>
        <p className="mt-3 text-gray-600 font-medium">Memuat data dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen bg-slate-100 p-4 w-full">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-red-100 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center text-2xl mx-auto mb-4">⚠️</div>
          <h3 className="text-lg font-bold text-gray-800 mb-1">Terjadi Kendala</h3>
          <p className="text-gray-500 text-sm mb-6">{error}</p>
          <div className="flex gap-3 justify-center">
            <button onClick={() => window.location.reload()} className="px-5 py-2 bg-emerald-800 text-white rounded-xl text-sm font-semibold hover:bg-emerald-900 transition">Refresh</button>
            <button onClick={() => window.location.href = '/login'} className="px-5 py-2 bg-gray-200 text-gray-700 rounded-xl text-sm font-semibold hover:bg-gray-300 transition">Login Ulang</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-100 font-sans w-full left-0 top-0">
      
      {/* SIDEBAR */}
      <aside className="w-64 bg-[#1b3d2b] text-white flex flex-col fixed h-full shadow-xl z-20">
        <div className="p-6 border-b border-emerald-900/40">
          <h3 className="text-2xl font-black tracking-wide text-white">
            Farm<span className="text-emerald-400">Store</span>
          </h3>
          <p className="text-xs text-emerald-300/70 mt-0.5 tracking-wider uppercase font-medium">Admin Dashboard</p>
        </div>
        
        {/* ✅ 2. DI SINI SEMUA TAG <a> SUDAH DIGANTI MENJADI <Link to="..."> */}
        <nav className="flex-1 px-4 py-6 space-y-1.5">
          <Link to="/admin" className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold bg-emerald-900/60 text-white shadow-inner transition">
            <FaTachometerAlt className="text-lg text-emerald-400" />
            <span>Dashboard</span>
          </Link>
          <Link to="/admin/products" className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-emerald-200/80 hover:bg-emerald-900/30 hover:text-white transition">
            <FaPaw className="text-lg" />
            <span>Data Hewan</span>
          </Link>
          <Link to="/admin/orders" className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-emerald-200/80 hover:bg-emerald-900/30 hover:text-white transition">
            <FaShoppingCart className="text-lg" />
            <span>Pesanan</span>
          </Link>
          <Link to="/admin/customers" className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-emerald-200/80 hover:bg-emerald-900/30 hover:text-white transition">
            <FaUsers className="text-lg" />
            <span>Pelanggan</span>
          </Link>
        </nav>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 ml-64 p-8 min-w-0 w-full flex flex-col">
        
        {/* TOPBAR */}
        <div className="flex justify-between items-center mb-8 bg-white p-4 rounded-2xl shadow-sm border border-gray-100 w-full">
          <h2 className="text-2xl font-bold text-gray-800 tracking-tight">Dashboard</h2>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-4 py-1.5 rounded-full text-sm font-bold text-slate-700">
              <FaUserCircle className="text-emerald-700 text-lg" />
              <span>{user?.username || 'admin'}</span>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 border border-emerald-700 text-emerald-700 hover:bg-emerald-50 px-5 py-1.5 rounded-full text-sm font-bold transition shadow-sm bg-white"
            >
              <FaSignOutAlt className="text-base" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* STATS GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 w-full">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex justify-between items-center hover:shadow-md transition duration-300 w-full">
            <div>
              <p className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Total Hewan</p>
              <h3 className="text-3xl font-extrabold text-[#1b3d2b] mt-1">{products.length}</h3>
            </div>
            <div className="p-4 bg-emerald-50 rounded-2xl text-emerald-700 text-2xl flex-shrink-0">
              <FaPaw />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex justify-between items-center hover:shadow-md transition duration-300 w-full">
            <div>
              <p className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Total Pesanan</p>
              <h3 className="text-3xl font-extrabold text-[#1b3d2b] mt-1">{orders.length}</h3>
            </div>
            <div className="p-4 bg-emerald-50 rounded-2xl text-emerald-700 text-2xl flex-shrink-0">
              <FaShoppingCart />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex justify-between items-center hover:shadow-md transition duration-300 w-full">
            <div>
              <p className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Pendapatan</p>
              <h3 className="text-2xl font-extrabold text-emerald-700 mt-1.5">{formatPrice(totalRevenue)}</h3>
            </div>
            <div className="p-4 bg-emerald-50 rounded-2xl text-emerald-700 text-2xl flex-shrink-0">
              <FaChartLine />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex justify-between items-center hover:shadow-md transition duration-300 w-full">
            <div>
              <p className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Pelanggan</p>
              <h3 className="text-3xl font-extrabold text-[#1b3d2b] mt-1">{uniqueCustomers}</h3>
            </div>
            <div className="p-4 bg-emerald-50 rounded-2xl text-emerald-700 text-2xl flex-shrink-0">
              <FaUsers />
            </div>
          </div>
        </div>

        {/* DYNAMIC CHART */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8 w-full">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-gray-800">Statistik Penjualan (Bulan Ini)</h3>
            <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
              <span className="w-3 h-3 bg-emerald-800 rounded-sm"></span> Total Penjualan (Rp)
            </div>
          </div>
          <div className="h-64 flex items-end justify-between px-6 pt-10 border-b border-gray-200 w-full pb-2">
            {weeklyStats.map((amount, idx) => {
              const percent = (amount / maxWeekly) * 100;
              return (
                <div key={idx} className="w-[20%] flex flex-col items-center group relative h-full justify-end">
                  {/* Tooltip/Label di atas bar */}
                  <span className="absolute -top-7 text-[10px] font-black text-emerald-800 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100 shadow-xs z-10 whitespace-nowrap">
                    {formatPrice(amount)}
                  </span>
                  
                  {/* Nilai nominal statis kecil di atas bar */}
                  <span className="text-[10px] font-extrabold text-emerald-800 mb-1.5 whitespace-nowrap">
                    {amount > 0 ? formatPrice(amount) : 'Rp 0'}
                  </span>
                  
                  {/* Bar Grafik */}
                  <div 
                    style={{ height: `${Math.max(percent, 4)}%` }}
                    className="w-full bg-emerald-800 rounded-t-xl shadow-inner hover:bg-emerald-700 transition-all duration-300 relative cursor-pointer min-h-[4px]"
                  >
                    {/* Efek gradien/glossy */}
                    <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent rounded-t-xl" />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex justify-between text-xs font-bold text-gray-400 mt-3 px-6 w-full">
            <span className="w-[20%] text-center">Minggu 1</span>
            <span className="w-[20%] text-center">Minggu 2</span>
            <span className="w-[20%] text-center">Minggu 3</span>
            <span className="w-[20%] text-center">Minggu 4</span>
          </div>
        </div>

        {/* TABLE CARD */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden w-full">
          <div className="p-6 border-b border-gray-50 bg-gray-50/50 flex items-center gap-2">
            <FaPaw className="text-emerald-700 text-lg" />
            <h3 className="text-lg font-bold text-gray-800">Daftar Produk Terbaru</h3>
          </div>
          
          {products.length === 0 ? (
            <p className="text-gray-500 text-center py-12 font-medium">Belum ada produk ternak tersedia.</p>
          ) : (
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-400 text-xs uppercase tracking-wider font-bold border-b border-slate-100">
                    <th className="py-4 px-6">ID</th>
                    <th className="py-4 px-6">Nama Produk</th>
                    <th className="py-4 px-6">Kategori</th>
                    <th className="py-4 px-6">Harga</th>
                    <th className="py-4 px-6">Stok</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
                  {products.slice(0, 5).map((product) => (
                    <tr key={product.id || product._id} className="hover:bg-slate-50/80 transition">
                      <td className="py-4 px-6 font-semibold text-slate-500">#{product.id || product._id}</td>
                      <td className="py-4 px-6 font-bold text-slate-800">{product.name}</td>
                      <td className="py-4 px-6">
                        <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full border border-emerald-100">
                          {product.category?.name || 'Umum'}
                        </span>
                      </td>
                      <td className="py-4 px-6 font-bold text-emerald-800">{formatPrice(product.price)}</td>
                      <td className="py-4 px-6 font-medium text-slate-600">{product.stock} ekor</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;