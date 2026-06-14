import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getProducts } from '../Services/api'; 
import { FiSearch, FiShoppingCart } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext'; // 1. MENGIMPORT CART CONTEXT MILIKMU

const ProductsPage = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('semua');
  const [search, setSearch] = useState('');
  const { user } = useAuth();
  const { addToCart } = useCart(); // 2. MENGAMBIL FUNGSI ADDTOCART DARI CONTEXTMU
  const [showCartAlert, setShowCartAlert] = useState(false);
  const [alertProduct, setAlertProduct] = useState(null);

  const categories = [
    { value: 'semua', label: 'Semua' },
    { value: 'sapi', label: 'Sapi' },
    { value: 'kambing', label: 'Kambing' },
    { value: 'domba', label: 'Domba' },
    { value: 'ayam', label: 'Ayam' },
    { value: 'bebek', label: 'Bebek' },
  ];

  const animalImages = {
    sapi: 'https://images.unsplash.com/photo-1546445317-29f4545e6d51?w=600&auto=format&fit=crop&q=80',
    kambing: 'https://images.unsplash.com/photo-1524413840807-0c3cb6fa808d?w=600&auto=format&fit=crop&q=80',
    domba: 'https://images.unsplash.com/photo-1484557985045-edf25e08da73?w=600&auto=format&fit=crop&q=80',
    ayam: 'https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?w=600&auto=format&fit=crop&q=80',
    bebek: 'https://images.unsplash.com/photo-1563281577-a7be47e20db9?w=600&auto=format&fit=crop&q=80'
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await getProducts();
      const dataFromApi = response?.data?.data || response?.data || [];
      setProducts(Array.isArray(dataFromApi) ? dataFromApi : []);
    } catch (error) {
      console.error('Failed to fetch products:', error);
      toast.error('Gagal memuat produk');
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

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase());
    if (category === 'semua') return matchesSearch;
    
    const productCategory = product.category?.name?.toLowerCase() || product.category?.toLowerCase() || '';
    const productName = product.name?.toLowerCase() || '';
    return matchesSearch && (productCategory.includes(category.toLowerCase()) || productName.includes(category.toLowerCase()));
  });

  const getProductImage = (product) => {
    if (product.image && product.image.startsWith('http') && !product.image.includes('placeholder') && !product.image.includes('localhost')) {
      return product.image;
    }
    const productName = product.name?.toLowerCase() || '';
    const productCategory = product.category?.name?.toLowerCase() || product.category?.toLowerCase() || '';

    if (nameIncludes(productName, productCategory, 'sapi')) return animalImages.sapi;
    if (nameIncludes(productName, productCategory, 'kambing')) return animalImages.kambing;
    if (nameIncludes(productName, productCategory, 'domba')) return animalImages.domba;
    if (nameIncludes(productName, productCategory, 'ayam')) return animalImages.ayam;
    if (nameIncludes(productName, productCategory, 'bebek')) return animalImages.bebek;
    return animalImages.ayam; 
  };

  const nameIncludes = (name, category, keyword) => name.includes(keyword) || category.includes(keyword);

  return (
    <div className="py-12 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <h1 className="text-3xl font-bold text-center mb-2 text-gray-800">Koleksi Hewan Ternak</h1>
        <p className="text-center text-gray-500 mb-8 text-sm">
          Pilih hewan ternak berkualitas dari peternak terpercaya
        </p>

        {/* Filter Kategori & Search */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-10 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex gap-2 flex-wrap justify-center md:justify-start">
            {categories.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setCategory(cat.value)}
                className={`px-5 py-2 rounded-full font-semibold text-sm transition-all duration-200 ${
                  category === cat.value ? 'bg-green-700 text-white shadow-md scale-105' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
          
          <div className="relative w-full md:w-80">
            <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg" />
            <input
              type="text"
              placeholder="Cari hewan ternak..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-12 pr-4 py-2 w-full border border-gray-200 rounded-full focus:outline-none focus:border-green-700 text-sm bg-gray-50"
            />
          </div>
        </div>

        {/* Grid List Produk */}
        {loading ? (
          <div className="flex justify-center py-24">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-700"></div>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-2xl shadow-sm border border-gray-100">
            <p className="text-gray-400 font-medium">Tidak ada jenis hewan ini yang tersedia.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <div key={product.id || product._id} className="bg-white rounded-2xl shadow-sm overflow-hidden hover:shadow-md transition duration-300 border border-gray-100 flex flex-col h-full">
                
                {/* Image Container */}
                <div className="w-full h-48 bg-gray-100 overflow-hidden relative">
                  {product.image ? (
                    <img 
                      src={product.image.startsWith('http') ? product.image : `http://localhost:5000${product.image}`} 
                      alt={product.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div className="w-full h-full bg-gradient-to-br from-emerald-600 to-teal-800 text-white flex items-center justify-center font-black text-6xl shadow-inner" style={{ display: product.image ? 'none' : 'flex' }}>
                    {product.name ? product.name.charAt(0).toUpperCase() : 'T'}
                  </div>
                  <span className="absolute top-3 right-3 bg-green-50 text-green-800 text-xs font-bold px-2.5 py-1 rounded-full border border-green-100 uppercase">
                    {product.category?.name || product.category || 'Ternak'}
                  </span>
                </div>

                {/* Info Text & Tombol */}
                <div className="p-5 flex flex-col flex-1">
                  <h3 className="text-md font-bold text-gray-800 mb-1 line-clamp-1">{product.name}</h3>
                  <p className="text-green-700 font-extrabold text-lg mb-2">{formatPrice(product.price)}</p>
                  <p className="text-gray-400 text-xs mb-4 line-clamp-2 flex-1">
                    {product.description || 'Hewan pilihan terbaik yang dirawat dengan pengawasan penuh tenaga ahli.'}
                  </p>
                  
                  <div className="flex gap-2 mt-auto">
                    <Link 
                      to={`/products/${product.id || product._id}`}
                      className="flex-1 text-center bg-gray-50 border border-gray-200 text-gray-600 py-2 rounded-full font-semibold text-xs hover:bg-gray-100 transition"
                    >
                      Detail
                    </Link>
                    
                    {/* PERBAIKAN TOMBOL PESAN: Memanggil addToCart dari Context-mu */}
                    <button 
                      disabled={product.stock <= 0}
                      onClick={() => {
                        if (!user) {
                          toast.error('Silakan login terlebih dahulu');
                          navigate('/login');
                          return;
                        }
                        
                        // Menstandarkan ID produk backend (karena ada yang pakai .id dan ._id)
                        const cleanProduct = {
                          ...product,
                          id: product.id || product._id
                        };

                        addToCart(cleanProduct, 1); // Memasukkan produk ke keranjang belanja
                        setAlertProduct(cleanProduct);
                        setShowCartAlert(true);
                        toast.success(`${product.name} berhasil ditambahkan!`);
                      }}
                      className={`flex-1 py-2 rounded-full font-semibold text-[11px] transition flex items-center justify-center gap-1 ${
                        product.stock <= 0 
                          ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                          : 'bg-green-700 text-white hover:bg-green-800'
                      }`}
                    >
                      {product.stock <= 0 ? (
                        'Stok Habis'
                      ) : (
                        <>
                          <FiShoppingCart /> + Keranjang
                        </>
                      )}
                    </button>
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}

      </div>

      {/* Pop Up Alert Sukses Tambah ke Keranjang */}
      {showCartAlert && alertProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs transition-opacity duration-300">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full mx-4 shadow-2xl border border-gray-100 transform scale-100 transition-all duration-300 text-center">
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-emerald-50 text-emerald-700 text-3xl mb-4 animate-bounce">
              🎉
            </div>
            <h3 className="text-xl font-black text-gray-800 mb-2">Masuk Keranjang! 🛒</h3>
            <p className="text-xs text-gray-500 mb-6">
              Hewan ternak <span className="font-bold text-emerald-800">{alertProduct.name}</span> telah berhasil dimasukkan ke keranjang belanja Anda.
            </p>

            {/* Actions */}
            <div className="flex flex-col gap-2">
              <Link
                to="/cart"
                className="w-full bg-green-700 hover:bg-green-800 text-white font-bold py-3 rounded-xl text-xs transition text-center shadow-xs"
              >
                Buka Keranjang
              </Link>
              <button
                onClick={() => setShowCartAlert(false)}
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

export default ProductsPage;