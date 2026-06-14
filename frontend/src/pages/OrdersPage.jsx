import React, { useState, useEffect } from 'react';
// ✅ PERBAIKAN: Impor getMyOrders dari api.js
import { getMyOrders } from '../Services/api'; 
import { useAuth } from '../contexts/AuthContext';

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    // Pastikan fetch dijalankan saat user ada
    if (user) {
      fetchOrders();
    }
  }, [user]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      // ✅ PERBAIKAN: Gunakan getMyOrders() agar hanya mengambil pesanan milik user yang login
      const response = await getMyOrders(); 
      
      // Mengambil data secara aman
      const data = response.data.data || response.data || [];
      setOrders(data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { color: 'bg-yellow-100 text-yellow-800', text: 'Pending' },
      processed: { color: 'bg-blue-100 text-blue-800', text: 'Diproses' },
      confirmed: { color: 'bg-blue-100 text-blue-800', text: 'Diproses' },
      shipped: { color: 'bg-purple-100 text-purple-800', text: 'Dikirim' },
      completed: { color: 'bg-green-100 text-green-800', text: 'Selesai' },
      delivered: { color: 'bg-green-100 text-green-800', text: 'Selesai' },
      cancelled: { color: 'bg-red-100 text-red-800', text: 'Dibatalkan' }
    };
    const config = statusConfig[status] || { color: 'bg-gray-100 text-gray-800', text: status };
    return <span className={`px-2 py-1 rounded text-sm font-medium ${config.color}`}>{config.text}</span>;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-700"></div>
      </div>
    );
  }

  return (
    <div className="container-custom py-12">
      <h1 className="text-3xl font-bold mb-8">Pesanan Saya</h1>
      
      {orders.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <p className="text-gray-500 mb-4">Belum ada pesanan</p>
          <a href="/products" className="btn-primary px-4 py-2 bg-green-700 text-white rounded">Mulai Belanja</a>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order.id} className="border rounded-lg overflow-hidden shadow-sm bg-white">
              <div className="bg-gray-50 p-4 border-b">
                <div className="flex justify-between items-center flex-wrap gap-2">
                  <div>
                    <span className="text-gray-500">Order ID: </span>
                    <span className="font-semibold">#{order.id}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Tanggal: </span>
                    <span>{order.createdAt ? new Date(order.createdAt).toLocaleDateString('id-ID') : '-'}</span>
                  </div>
                  <div>{getStatusBadge(order.status)}</div>
                </div>
              </div>
              <div className="p-4">
                <div className="flex gap-4 flex-wrap">
                  {order.product?.image ? (
                    <img
                      src={order.product.image.startsWith('http') ? order.product.image : `http://localhost:5000${order.product.image}`}
                      alt={order.product?.name}
                      className="w-24 h-24 object-cover rounded shadow-inner"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div className="w-24 h-24 bg-gradient-to-br from-emerald-600 to-teal-800 text-white rounded flex items-center justify-center font-black text-4xl shadow-inner" style={{ display: order.product?.image ? 'none' : 'flex' }}>
                    {order.product?.name ? order.product.name.charAt(0).toUpperCase() : 'T'}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg">{order.product?.name || 'Produk Tidak Ditemukan'}</h3>
                    <p className="text-gray-500">Jumlah: {order.quantity} ekor</p>
                    <p className="text-green-700 font-bold mt-2">{formatPrice(order.totalPrice)}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrdersPage;