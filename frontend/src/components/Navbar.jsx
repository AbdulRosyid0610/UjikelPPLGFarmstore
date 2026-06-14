import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext'; 
import { FaShoppingCart, FaUserCircle, FaBox } from 'react-icons/fa'; // Tambahkan FaBox untuk ikon Pesanan

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const { getTotalItems } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const isInsideAdminPage = location.pathname.startsWith('/admin');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          {/* LOGO */}
          <div className="flex-shrink-0">
            <Link to="/" className="text-xl font-black text-[#1b3d2b] tracking-wide">
              Farm<span className="text-emerald-600">Store</span>
            </Link>
          </div>

          {!isInsideAdminPage && (
            <div className="hidden md:flex space-x-8 text-sm font-semibold text-gray-600">
              <Link to="/" className="hover:text-emerald-700 transition">Beranda</Link>
              <Link to="/products" className="hover:text-emerald-700 transition">Hewan Ternak</Link>
              <Link to="/contact" className="hover:text-emerald-700 transition">Kontak</Link>
            </div>
          )}

          <div className="flex items-center gap-4">
            {user ? (
              <>
                {!isInsideAdminPage && !isAdmin && (
                  <>
                    {/* MENU PESANAN SAYA (Arahkan ke /orders) */}
                    <Link to="/orders" className="flex items-center gap-1.5 text-gray-600 hover:text-emerald-700 text-sm font-semibold transition">
                      <FaBox className="text-lg" />
                      <span className="hidden sm:inline">Pesanan Saya</span>
                    </Link>

                    {/* MENU KERANJANG (Arahkan ke /cart) */}
                    <Link to="/cart" className="flex items-center gap-1.5 text-gray-600 hover:text-emerald-700 text-sm font-semibold transition">
                      <div className="relative p-2">
                        <FaShoppingCart className="text-lg" />
                        {getTotalItems() > 0 && (
                          <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center animate-bounce">
                            {getTotalItems()}
                          </span>
                        )}
                      </div>
                      <span className="hidden sm:inline">Keranjang</span>
                    </Link>
                  </>
                )}

                <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-full text-sm font-bold text-slate-700">
                  <FaUserCircle className="text-emerald-700 text-lg" />
                  <span>{user.username}</span>
                </div>

                <button
                  onClick={handleLogout}
                  className="border border-emerald-700 text-emerald-700 hover:bg-emerald-50 px-4 py-1.5 rounded-full text-sm font-bold transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link to="/login" className="bg-emerald-700 hover:bg-emerald-800 text-white px-6 py-1.5 rounded-full text-sm font-bold transition">
                Masuk
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;