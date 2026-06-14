import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom'; 
import { useCart } from '../contexts/CartContext'; 
import { useAuth } from '../contexts/AuthContext'; 
import { createOrder } from '../Services/api';
import toast from 'react-hot-toast';
import { FiMinus, FiPlus, FiTrash, FiCheckCircle } from 'react-icons/fi';
import { FaUserEdit, FaUser, FaEnvelope, FaPhoneAlt, FaMapMarkerAlt, FaTag, FaRegCommentDots } from 'react-icons/fa';

const CartPage = () => {
  const { cartItems, removeFromCart, updateQuantity, getTotalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate(); 
  const [loading, setLoading] = useState(false); 
  
  // State navigasi step: 'cart' atau 'checkout'
  const [step, setStep] = useState('cart');

  // State untuk menangkap isian form data pemesan
  const [formData, setFormData] = useState({
    fullName: '',
    email: user?.email || '',
    phone: '',
    address: '',
    paymentMethod: 'Transfer Bank (BCA/Mandiri)',
    notes: ''
  });

  const formatPrice = (price) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Validasi sebelum membuka halaman form data pemesan
  const goToCheckoutStep = () => {
    if (!user) {
      toast.error('Silakan login terlebih dahulu');
      return;
    }
    if (cartItems.length === 0) {
      toast.error('Keranjang kosong');
      return;
    }
    setStep('checkout');
  };

  // ✅ PERBAIKAN UTAMA: Mengirim semua isi keranjang belanja sekaligus & membersihkan otomatis jika ada data 404
  const handleProsesPesanan = async (e) => {
    e.preventDefault();

    if (!formData.fullName || !formData.email || !formData.phone || !formData.address) {
      toast.error('Mohon lengkapi semua bidang wajib (*)');
      return;
    }

    setLoading(true);
    try {
      if (cartItems.length === 0) {
        toast.error('Keranjang belanja kosong');
        return;
      }

      // 📦 Memetakan seluruh produk di keranjang menjadi struktur array terbungkus
      const orderPayload = {
        shippingAddress: formData.address,
        paymentMethod: formData.paymentMethod,
        notes: formData.notes || '-',
        items: cartItems.map(item => ({
          productId: item.id || item._id,
          quantity: item.quantity
        }))
      };

      // Kirim satu payload array utuh ke backend controller terbaru
      await createOrder(orderPayload);
      
      toast.success(`Pesanan Anda berhasil diproses sekaligus!`);
      clearCart();
      setStep('cart');
      
      // Redirect aman ke halaman daftar pesanan user
      navigate('/orders'); 
      
    } catch (error) {
      console.error('Checkout error:', error);
      
      // 🌟 PROTEKSI DATA SAMPAH: Jika backend merespons 404 (produk tidak terdaftar di database)
      if (error.response && error.response.status === 404) {
        toast.error(`${error.response.data.message || 'Ada produk tidak valid'}. Keranjang otomatis dibersihkan.`);
        clearCart(); // Menghapus localstorage/state yang tersangkut data lama
        setStep('cart');
      } else {
        toast.error(error.response?.data?.message || 'Gagal memproses pesanan ke server admin');
      }
    } finally {
      setLoading(false);
    }
  };
  
  const handleDecreaseQuantity = (id, currentQuantity) => {
    if (currentQuantity > 1) {
      updateQuantity(id, currentQuantity - 1);
    }
  };

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalProducts = cartItems.length;

  const defaultImage = 'https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?w=150&q=80';

  if (cartItems.length === 0) {
    return (
      <div className="container-custom py-20 text-center">
        <div className="text-6xl mb-4">🛒</div>
        <h1 className="text-2xl font-bold mb-4">Keranjang Belanja Kosong</h1>
        <p className="text-gray-600 mb-8">Yuk, mulai belanja hewan ternak idaman Anda!</p>
        <Link to="/products" className="bg-green-700 text-white px-6 py-3 rounded-full hover:bg-green-800 transition inline-block">
          Mulai Belanja
        </Link>
      </div>
    );
  }

  return (
    <div className="container-custom py-12 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto px-4">
        
        {/* TAMPILAN 1: LIST KERANJANG BELANJA */}
        {step === 'cart' && (
          <>
            <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">Keranjang Belanja</h1>
            
            {/* Tampilan Desktop */}
            <div className="hidden md:block bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
              <div className="grid grid-cols-12 bg-green-700 text-white p-4 font-semibold">
                <div className="col-span-5">Produk</div>
                <div className="col-span-2 text-center">Harga Satuan</div>
                <div className="col-span-3 text-center">Jumlah</div>
                <div className="col-span-1 text-center">Hapus</div>
                <div className="col-span-1 text-right">Subtotal</div>
              </div>
              
              {cartItems.map((item, idx) => (
                <div key={item.id} className={`grid grid-cols-12 items-center p-4 bg-white ${idx !== cartItems.length - 1 ? 'border-b border-gray-100' : ''}`}>
                  <div className="col-span-5 flex gap-4 items-center">
                    {item.image ? (
                      <img 
                        src={item.image.startsWith('http') ? item.image : `http://localhost:5000${item.image}`} 
                        alt={item.name}
                        className="w-16 h-16 object-cover rounded-lg shadow-sm"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <div className="w-16 h-16 bg-gradient-to-br from-emerald-600 to-teal-800 text-white rounded-lg flex items-center justify-center font-black text-2xl shadow-inner" style={{ display: item.image ? 'none' : 'flex' }}>
                      {item.name ? item.name.charAt(0).toUpperCase() : 'T'}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-800 text-sm">{item.name}</h3>
                      <p className="text-gray-400 text-xs mt-0.5">Stok: {item.stock || 10} ekor</p>
                    </div>
                  </div>
                  
                  <div className="col-span-2 text-center font-semibold text-gray-700">
                    {formatPrice(item.price)}
                  </div>
                  
                  <div className="col-span-3 flex items-center justify-center gap-3">
                    <button
                      onClick={() => handleDecreaseQuantity(item.id, item.quantity)}
                      className={`w-8 h-8 rounded-full flex items-center justify-center border transition ${
                        item.quantity <= 1 ? 'bg-gray-50 text-gray-300 cursor-not-allowed' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                      disabled={item.quantity <= 1}
                    >
                      <FiMinus size={14} />
                    </button>
                    <span className="font-bold text-gray-800 min-w-[30px] text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="w-8 h-8 bg-gray-100 text-gray-600 border rounded-full flex items-center justify-center hover:bg-gray-200 transition"
                    >
                      <FiPlus size={14} />
                    </button>
                  </div>
                  
                  <div className="col-span-1 flex justify-center">
                    <button onClick={() => removeFromCart(item.id)} className="text-red-400 hover:text-red-600 p-2 transition">
                      <FiTrash size={18} />
                    </button>
                  </div>
                  
                  <div className="col-span-1 text-right font-bold text-green-700">
                    {formatPrice(item.price * item.quantity)}
                  </div>
                </div>
              ))}
            </div>

            {/* Tampilan Mobile */}
            <div className="md:hidden space-y-4">
              {cartItems.map((item) => (
                <div key={item.id} className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
                  <div className="flex gap-4">
                    {item.image ? (
                      <img 
                        src={item.image.startsWith('http') ? item.image : `http://localhost:5000${item.image}`} 
                        alt={item.name} 
                        className="w-20 h-20 object-cover rounded-lg" 
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <div className="w-20 h-20 bg-gradient-to-br from-emerald-600 to-teal-800 text-white rounded-lg flex items-center justify-center font-black text-3xl shadow-inner" style={{ display: item.image ? 'none' : 'flex' }}>
                      {item.name ? item.name.charAt(0).toUpperCase() : 'T'}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <h3 className="font-bold text-gray-800 text-sm">{item.name}</h3>
                        <button onClick={() => removeFromCart(item.id)} className="text-red-400">
                          <FiTrash size={16} />
                        </button>
                      </div>
                      <p className="text-green-700 font-extrabold text-sm mt-1">{formatPrice(item.price)}</p>
                      <div className="flex items-center gap-3 mt-2">
                        <button onClick={() => handleDecreaseQuantity(item.id, item.quantity)} className="w-7 h-7 bg-gray-100 rounded-full flex items-center justify-center" disabled={item.quantity <= 1}>
                          <FiMinus size={12} />
                        </button>
                        <span className="text-sm font-bold">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="w-7 h-7 bg-gray-100 rounded-full flex items-center justify-center">
                          <FiPlus size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Blok Ringkasan Total */}
            <div className="mt-8 flex justify-end">
              <div className="w-full md:w-80 bg-white rounded-xl shadow-md p-6 border border-gray-100">
                <h2 className="text-base font-bold text-gray-800 border-b pb-3 mb-3">Ringkasan Belanja</h2>
                <div className="space-y-2.5 text-sm">
                  <div className="flex justify-between text-gray-500">
                    <span>Total Item:</span>
                    <span className="font-semibold text-gray-700">{totalItems} ekor</span>
                  </div>
                  <div className="flex justify-between text-gray-500">
                    <span>Total Produk:</span>
                    <span className="font-semibold text-gray-700">{totalProducts} jenis</span>
                  </div>
                  <div className="border-t pt-3 mt-3 flex justify-between items-center">
                    <span className="font-bold text-gray-800">Total Harga:</span>
                    <span className="font-black text-green-700 text-xl">{formatPrice(getTotalPrice())}</span>
                  </div>
                </div>
                
                <button
                  onClick={goToCheckoutStep}
                  className="w-full bg-green-700 text-white py-3 mt-5 rounded-xl hover:bg-green-800 transition font-bold text-sm shadow-sm"
                >
                   Checkout Sekarang
                </button>
              </div>
            </div>
          </>
        )}

        {/* TAMPILAN 2: FORM DATA PEMESAN */}
        {step === 'checkout' && (
          <div className="max-w-xl mx-auto">
            
            <button 
              onClick={() => setStep('cart')}
              className="text-gray-500 hover:text-emerald-700 text-xs font-semibold mb-4 flex items-center gap-1 bg-white px-3 py-1.5 rounded-full shadow-xs border transition"
            >
              ← Kembali ke Keranjang
            </button>

            <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
              
              <div className="flex items-center gap-3 mb-8 pl-1 border-l-4 border-emerald-600 rounded-xs">
                <FaUserEdit className="text-2xl text-slate-800" />
                <h2 className="text-xl font-extrabold text-slate-800 tracking-tight">Data Pemesan</h2>
              </div>

              <form onSubmit={handleProsesPesanan} className="space-y-5">
                
                {/* 1. Nama Lengkap */}
                <div>
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-700 mb-2">
                    <FaUser className="text-emerald-600 text-[11px]" />
                    Nama Lengkap <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    required
                    placeholder="Contoh: Ahmad Fauzi"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm placeholder-gray-400 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition-all bg-white text-gray-800"
                  />
                </div>

                {/* 2. Email */}
                <div>
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-700 mb-2">
                    <FaEnvelope className="text-emerald-600 text-[11px]" />
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="email@contoh.com"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm placeholder-gray-400 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition-all bg-white text-gray-800"
                  />
                </div>

                {/* 3. Nomor Telepon */}
                <div>
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-700 mb-2">
                    <FaPhoneAlt className="text-emerald-600 text-[11px]" />
                    Nomor Telepon <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    placeholder="0812-3456-7890"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm placeholder-gray-400 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition-all bg-white text-gray-800"
                  />
                </div>

                {/* 4. Alamat Lengkap */}
                <div>
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-700 mb-2">
                    <FaMapMarkerAlt className="text-emerald-600 text-[11px]" />
                    Alamat Lengkap <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="address"
                    required
                    rows="3"
                    placeholder="Jl. Mawar No. 10, RT 01 RW 02, Kelurahan ..."
                    value={formData.address}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm placeholder-gray-400 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition-all bg-white text-gray-800 resize-none"
                  />
                </div>

                {/* 5. Metode Pembayaran */}
                <div>
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-700 mb-2">
                    <FaTag className="text-emerald-600 text-[11px]" />
                    Metode Pembayaran
                  </label>
                  <select
                    name="paymentMethod"
                    value={formData.paymentMethod}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-600 bg-white text-gray-800 appearance-none cursor-pointer font-medium"
                  >
                    <option value="Transfer Bank (BCA/Mandiri)"> Transfer Bank (BCA/Mandiri)</option>
                    <option value="E-Wallet (Dana/OVO)"> E-Wallet (Dana/OVO)</option>
                    <option value="COD (Bayar di Tempat)"> COD (Bayar di Tempat)</option>
                  </select>
                </div>

                {/* 6. Catatan (Opsional) */}
                <div>
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-700 mb-2">
                    <FaRegCommentDots className="text-emerald-600 text-[11px]" />
                    Catatan (opsional)
                  </label>
                  <textarea
                    name="notes"
                    rows="2"
                    placeholder="Contoh: Titip di pos satpam..."
                    value={formData.notes}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm placeholder-gray-400 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition-all bg-white text-gray-800 resize-none"
                  />
                </div>

                {/* Ringkasan Pembayaran */}
                <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 mt-2 flex justify-between items-center text-sm">
                  <span className="font-semibold text-emerald-800">Total Pembayaran:</span>
                  <span className="font-black text-emerald-700 text-base">{formatPrice(getTotalPrice())}</span>
                </div>

                {/* Tombol Proses Pesanan */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3.5 px-4 rounded-full font-bold text-sm shadow-md transition duration-200 flex items-center justify-center gap-2 mt-6 active:scale-98 disabled:bg-gray-400"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <FiCheckCircle className="text-base" /> Proses Pesanan
                    </>
                  )}
                </button>

              </form>

            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default CartPage;