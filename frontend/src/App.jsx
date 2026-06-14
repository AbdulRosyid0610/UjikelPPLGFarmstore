import React from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom';

import { AuthProvider, useAuth } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';

import Navbar from './components/Navbar';

// USER PAGES
import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import ContactPage from './pages/ContactPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CartPage from './pages/CartPage';
import OrdersPage from './pages/OrdersPage';

// ==========================================
// ADMIN PAGES (IMPORT HALAMAN ADMIN DI SINI)
// ==========================================
import AdminDashboard from './pages/Admin/AdminDashboard';
import ProductsAdminPage from './pages/Admin/ProductsAdminPage'; // ✅ Tambah ini
import OrdersAdminPage from './pages/Admin/OrdersAdminPage';     // ✅ Tambah ini
import CustomersAdminPage from './pages/Admin/CustomersAdminPage'; // ✅ Tambah ini

// =========================
// ADMIN ROUTE PROTECTION
// =========================
const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();

  // ✅ Tunggu sampai proses pengecekan login selesai
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-white">
        <div className="text-xl font-semibold text-green-700 animate-pulse">
          Memuat data...
        </div>
      </div>
    );
  }

  // ✅ Periksa langsung ke user.role agar deteksi admin 100% akurat
  if (!user || user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return children;
};

// =========================
// APP CONTENT
// =========================
const AppContent = () => {
  const location = useLocation();

  const isAdminPage = location.pathname.startsWith('/admin');

  return (
    <div className="flex flex-col min-h-screen bg-white">

      {/* Navbar hanya tampil di halaman user */}
      {!isAdminPage && <Navbar />}

      <main className="flex-1">
        <Routes>

          {/* USER ROUTES */}
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/product/:id" element={<ProductDetailPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/orders" element={<OrdersPage />} />

          {/* ==========================================
              ADMIN ROUTES (DAFTARKAN SEMUA RUTE DI SINI)
             ========================================== */}
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/products"
            element={
              <AdminRoute>
                <ProductsAdminPage />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/orders"
            element={
              <AdminRoute>
                <OrdersAdminPage />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/customers"
            element={
              <AdminRoute>
                <CustomersAdminPage />
              </AdminRoute>
            }
          />

          {/* PAGE NOT FOUND */}
          <Route path="*" element={<Navigate to="/" replace />} />

        </Routes>
      </main>

    </div>
  );
};

// =========================
// ROOT APP
// =========================
function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <AppContent />
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;