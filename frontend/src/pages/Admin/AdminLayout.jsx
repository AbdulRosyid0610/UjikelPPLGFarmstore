import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import { FaTachometerAlt, FaPaw, FaShoppingCart, FaUsers } from 'react-icons/fa';

const AdminLayout = () => {
  return (
    <div className="flex min-h-screen bg-slate-100 w-full">
      {/* SIDEBAR */}
      <aside className="w-64 bg-[#1b3d2b] text-white flex flex-col fixed h-full shadow-xl z-10">
        <div className="p-6 border-b border-emerald-900/40">
          <h3 className="text-2xl font-black text-white">Farm<span className="text-emerald-400">Store</span></h3>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-1.5">
          <Link to="/admin" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-emerald-900/30 text-white transition"><FaTachometerAlt /><span>Dashboard</span></Link>
          <Link to="/admin/products" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-emerald-900/30 text-white transition"><FaPaw /><span>Data Hewan</span></Link>
          <Link to="/admin/orders" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-emerald-900/30 text-white transition"><FaShoppingCart /><span>Pesanan</span></Link>
          <Link to="/admin/customers" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-emerald-900/30 text-white transition"><FaUsers /><span>Pelanggan</span></Link>
        </nav>
      </aside>

      {/* TEMPAT UNTUK KONTEN HALAMAN YANG DIKLIK */}
      <div className="flex-1 ml-64 p-8 w-full">
        <Outlet /> 
      </div>
    </div>
  );
};

export default AdminLayout;