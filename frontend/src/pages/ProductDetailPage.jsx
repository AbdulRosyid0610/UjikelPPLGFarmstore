import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getProductById, createOrder } from '../Services/api';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import toast, { Toaster } from 'react-hot-toast';
import { FaPaw, FaWeightHanging, FaHourglassHalf, FaShoppingBag, FaShoppingCart, FaArrowLeft, FaCheckCircle, FaSpinner } from 'react-icons/fa';

const ProductDetailPage = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [orderLoading, setOrderLoading] = useState(false);
  const [cartLoading, setCartLoading] = useState(false);
  const { user } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  // State popup alert sukses
  const [alertState, setAlertState] = useState({
    show: false,
    title: '',
    message: '',
    type: 'cart', // 'cart' atau 'order'
  });

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const response = await getProductById(id);
      setProduct(response.data.data);
    } catch (error) {
      console.error('Error fetching product:', error);
      toast.error('Produk tidak ditemukan');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (!user) {
      toast.error('Silakan login terlebih dahulu');
      navigate('/login');
      return;
    }

    setCartLoading(true);
    try {
      const cleanProduct = {
        ...product,
        id: product.id || product._id
      };
      addToCart(cleanProduct, quantity);
      
      setAlertState({
        show: true,
        title: 'Masuk Keranjang! 🛒',
        message: `${product.name} sebanyak ${quantity} ekor berhasil dimasukkan ke keranjang belanja Anda.`,
        type: 'cart'
      });
      
      toast.success(`${product.name} masuk keranjang!`);
    } catch (error) {
      toast.error('Gagal memasukkan ke keranjang');
    } finally {
      setCartLoading(false);
    }
  };

  const handleOrder = async () => {
    if (!user) {
      toast.error('Silakan login terlebih dahulu');
      navigate('/login');
      return;
    }

    setOrderLoading(true);
    try {
      // Mengirimkan struktur payload dengan list items sesuai kebutuhan backend terbaru
      await createOrder({
        shippingAddress: user.address || 'Alamat pengiriman default',
        paymentMethod: 'Transfer Bank (BCA/Mandiri)',
        notes: 'Pesanan langsung dari halaman produk',
        items: [
          {
            productId: product.id || product._id,
            quantity: quantity
          }
        ]
      });

      setAlertState({
        show: true,
        title: 'Pesanan Diterima! 🎉',
        message: `Transaksi untuk ${product.name} sebanyak ${quantity} ekor telah berhasil diproses ke server admin.`,
        type: 'order'
      });

      toast.success('Pesanan sukses dibuat!');
    } catch (error) {
      console.error('Order error:', error);
      toast.error(error.response?.data?.message || 'Gagal membuat pesanan');
    } finally {
      setOrderLoading(false);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-96 w-full">
        <FaSpinner className="animate-spin text-green-700 text-4xl mb-3" />
        <p className="text-gray-500 font-semibold text-sm">Memuat detail hewan...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container-custom py-24 text-center">
        <h1 className="text-2xl font-bold text-red-600 mb-4 font-sans">Hewan ternak tidak ditemukan</h1>
        <Link to="/products" className="bg-green-700 hover:bg-green-800 text-white px-6 py-2.5 rounded-full font-bold text-sm inline-block shadow-sm">
          Kembali ke Daftar Hewan
        </Link>
      </div>
    );
  }

  return (
    <div className="py-12 bg-gray-50/50 min-h-screen">
      <Toaster position="top-right" />
      <div className="max-w-6xl mx-auto px-4">
        
        {/* Back navigation */}
        <Link 
          to="/products" 
          className="inline-flex items-center gap-2 text-gray-500 hover:text-green-700 font-bold text-xs mb-8 transition bg-white px-4 py-2 rounded-full border border-gray-100 shadow-xs"
        >
          <FaArrowLeft /> Kembali ke Daftar
        </Link>

        <div className="grid md:grid-cols-12 gap-10 bg-white p-6 md:p-10 rounded-3xl shadow-sm border border-gray-100">
          
          {/* Gambar & Galeri (Kiri) */}
          <div className="md:col-span-6">
            {product.image ? (
              <div className="relative w-full h-[320px] md:h-[420px] bg-slate-100 rounded-2xl overflow-hidden shadow-inner border border-gray-100">
                <img
                  src={product.image.startsWith('http') ? product.image : `http://localhost:5000${product.image}`}
                  alt={product.name}
                  className="w-full h-full object-cover transition duration-300 hover:scale-105"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-600/80 to-teal-800/80 text-white flex items-center justify-center font-black text-9xl hidden shadow-inner">
                  {product.name ? product.name.charAt(0).toUpperCase() : 'P'}
                </div>
              </div>
            ) : (
              <div className="w-full h-[320px] md:h-[420px] bg-gradient-to-br from-emerald-600 to-teal-800 text-white rounded-2xl shadow-inner flex items-center justify-center font-black text-[120px]">
                {product.name ? product.name.charAt(0).toUpperCase() : 'T'}
              </div>
            )}
          </div>

          {/* Detail Hewan (Kanan) */}
          <div className="md:col-span-6 flex flex-col justify-between">
            <div>
              <span className="inline-block bg-emerald-50 text-emerald-800 text-xs font-bold px-3 py-1.5 rounded-full border border-emerald-100 uppercase tracking-wider mb-4">
                {product.category?.name || 'Kategori Ternak'}
              </span>
              
              <h1 className="text-3xl font-extrabold text-slate-800 leading-tight mb-3 font-sans">{product.name}</h1>
              
              <p className="text-emerald-700 text-3xl font-black mb-6">{formatPrice(product.price)}</p>

              {/* Grid Spek */}
              <div className="grid grid-cols-3 gap-3 mb-6">
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-center">
                  <div className="flex justify-center text-slate-400 mb-1 text-sm"><FaWeightHanging /></div>
                  <span className="block text-[10px] uppercase font-bold text-slate-400">Berat</span>
                  <span className="text-xs font-extrabold text-slate-700">{product.weight ? `${product.weight} kg` : '-'}</span>
                </div>
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-center">
                  <div className="flex justify-center text-slate-400 mb-1 text-sm"><FaHourglassHalf /></div>
                  <span className="block text-[10px] uppercase font-bold text-slate-400">Umur</span>
                  <span className="text-xs font-extrabold text-slate-700">{product.age || '-'}</span>
                </div>
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-center">
                  <div className="flex justify-center text-slate-400 mb-1 text-sm"><FaPaw /></div>
                  <span className="block text-[10px] uppercase font-bold text-slate-400">Stok Sisa</span>
                  <span className={`text-xs font-extrabold ${product.stock < 5 ? 'text-red-600' : 'text-emerald-700'}`}>
                    {product.stock} ekor
                  </span>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-6 mb-6">
                <h3 className="font-bold text-gray-800 text-sm mb-2">Deskripsi Produk</h3>
                <p className="text-gray-500 text-xs leading-relaxed font-medium">
                  {product.description || 'Hewan pilihan terbaik yang terjamin kesehatannya, dirawat dengan pemberian pakan berkualitas di bawah pengawasan tenaga ahli peternakan.'}
                </p>
              </div>
            </div>

            <div>
              {/* Pengaturan Kuantitas */}
              <div className="mb-6 bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="block text-xs font-bold text-gray-700">Pilih Jumlah</span>
                  <span className="text-[10px] text-gray-400 font-medium">Maksimal pembelian {product.stock} ekor</span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={product.stock === 0}
                    className="w-8 h-8 bg-white border border-gray-200 rounded-full flex items-center justify-center font-bold text-gray-600 hover:bg-gray-100 transition disabled:opacity-50"
                  >
                    -
                  </button>
                  <span className="text-sm font-extrabold w-8 text-center text-slate-800">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    disabled={product.stock === 0}
                    className="w-8 h-8 bg-white border border-gray-200 rounded-full flex items-center justify-center font-bold text-gray-600 hover:bg-gray-100 transition disabled:opacity-50"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Total pembayaran */}
              <div className="flex justify-between items-center mb-6 bg-emerald-50/50 border border-emerald-100/50 p-4 rounded-2xl">
                <span className="text-xs font-bold text-emerald-800">Subtotal Pembayaran:</span>
                <span className="text-xl font-black text-emerald-700">{formatPrice(product.price * quantity)}</span>
              </div>

              {/* Tombol Aksi */}
              <div className="flex gap-4">
                <button
                  onClick={handleAddToCart}
                  disabled={product.stock === 0 || cartLoading}
                  className="flex-1 border-2 border-green-700 text-green-700 hover:bg-green-50 font-bold py-3 px-4 rounded-xl text-xs transition flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
                >
                  <FaShoppingCart /> Masukkan Keranjang
                </button>
                
                <button
                  onClick={handleOrder}
                  disabled={product.stock === 0 || orderLoading}
                  className="flex-1 bg-green-700 hover:bg-green-800 text-white font-bold py-3 px-4 rounded-xl text-xs transition flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 shadow-md shadow-green-700/10"
                >
                  {orderLoading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <FaShoppingBag /> Beli Sekarang
                    </>
                  )}
                </button>
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* ================= ALERTS SUCCESS POPUP MODAL ================= */}
      {alertState.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full mx-4 shadow-2xl border border-gray-100 text-center transform scale-100 transition duration-300">
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-emerald-50 text-emerald-700 text-3xl mb-4 animate-bounce">
              <FaCheckCircle className="text-emerald-600" />
            </div>
            
            <h3 className="text-xl font-black text-slate-800 mb-2">{alertState.title}</h3>
            
            <p className="text-xs text-gray-500 leading-relaxed mb-6">
              {alertState.message}
            </p>

            {/* Actions */}
            <div className="flex flex-col gap-2">
              <Link
                to={alertState.type === 'cart' ? '/cart' : '/orders'}
                className="w-full bg-green-700 hover:bg-green-800 text-white font-bold py-3 rounded-xl text-xs transition text-center shadow-xs"
              >
                {alertState.type === 'cart' ? 'Lihat Keranjang' : 'Buka Pesanan Saya'}
              </Link>
              
              <button
                onClick={() => setAlertState(prev => ({ ...prev, show: false }))}
                className="w-full bg-slate-50 hover:bg-slate-100 text-slate-600 font-bold py-3 rounded-xl text-xs transition"
              >
                Lanjut Belanja
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetailPage;