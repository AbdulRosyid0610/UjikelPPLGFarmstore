import React from "react";
import { Link } from 'react-router-dom';
import { 
  FaTachometerAlt, 
  FaPaw, 
  FaShoppingCart, 
  FaUsers, 
  FaUserCircle, 
  FaSignOutAlt 
} from 'react-icons/fa';

const DashboardPage = () => {
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  return (
    <div className="flex min-h-screen bg-slate-100 font-sans w-full left-0 top-0">
      
      {/* SIDEBAR */}
      <aside className="w-64 bg-[#1b3d2b] text-white flex flex-col fixed h-full shadow-xl z-10">
        <div className="p-6 border-b border-emerald-900/40">
          <h3 className="text-2xl font-black tracking-wide text-white">
            Farm<span className="text-emerald-400">Store</span>
          </h3>
          <p className="text-xs text-emerald-300/70 mt-0.5 tracking-wider uppercase font-medium">Admin Dashboard</p>
        </div>
        
        <nav className="flex-1 px-4 py-6 space-y-1.5">
          {/* Dashboard Aktif */}
          <Link to="/admin" className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold bg-emerald-900/60 text-white shadow-inner transition">
            <FaTachometerAlt className="text-lg text-emerald-400" />
            <span>Dashboard</span>
          </Link>
          {/* Data Hewan -> Menuju file ProductsAdminPage.jsx */}
          <Link to="/admin/products" className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-emerald-200/80 hover:bg-emerald-900/30 hover:text-white transition">
            <FaPaw className="text-lg" />
            <span>Data Hewan</span>
          </Link>
          {/* Pesanan -> Menuju file OrdersAdminPage.jsx */}
          <Link to="/admin/orders" className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-emerald-200/80 hover:bg-emerald-900/30 hover:text-white transition">
            <FaShoppingCart className="text-lg" />
            <span>Pesanan</span>
          </Link>
          {/* Pelanggan -> Menuju file CustomersAdminPage.jsx */}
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
          <h2 className="text-2xl font-bold text-gray-800 tracking-tight">Dashboard Admin</h2>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-4 py-1.5 rounded-full text-sm font-bold text-slate-700">
              <FaUserCircle className="text-emerald-700 text-lg" />
              <span>admin</span>
            </div>
            <button onClick={handleLogout} className="flex items-center gap-2 border border-emerald-700 text-emerald-700 hover:bg-emerald-50 px-5 py-1.5 rounded-full text-sm font-bold transition shadow-sm bg-white">
              <FaSignOutAlt className="text-base" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* KONTEN STATS DARI KODE KAMU */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8 w-full">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex justify-between items-center hover:shadow-md transition duration-300 w-full">
            <div>
              <p className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Total Hewan</p>
              <h3 className="text-3xl font-extrabold text-[#1b3d2b] mt-1">13</h3>
            </div>
            <div className="p-4 bg-emerald-50 rounded-2xl text-emerald-700 text-2xl flex-shrink-0">
              <FaPaw />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex justify-between items-center hover:shadow-md transition duration-300 w-full">
            <div>
              <p className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Total Pesanan</p>
              <h3 className="text-3xl font-extrabold text-[#1b3d2b] mt-1">3</h3>
            </div>
            <div className="p-4 bg-emerald-50 rounded-2xl text-emerald-700 text-2xl flex-shrink-0">
              <FaShoppingCart />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex justify-between items-center hover:shadow-md transition duration-300 w-full">
            <div>
              <p className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Pelanggan</p>
              <h3 className="text-3xl font-extrabold text-[#1b3d2b] mt-1">3</h3>
            </div>
            <div className="p-4 bg-emerald-50 rounded-2xl text-emerald-700 text-2xl flex-shrink-0">
              <FaUsers />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default DashboardPage;