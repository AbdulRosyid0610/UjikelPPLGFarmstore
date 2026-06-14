import React from 'react';
import { Link } from 'react-router-dom';

const ProductCard = ({ product }) => {
  const formatPrice = (price) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
      <Link to={`/products/${product.id}`}>
        <img
          src={product.image || 'https://placehold.co/400x300/2b6e3c/white?text=FarmStore'}
          alt={product.name}
          className="w-full h-48 object-cover hover:scale-105 transition-transform duration-300"
        />
      </Link>
      <div className="p-4">
        <Link to={`/products/${product.id}`}>
          <h3 className="font-semibold text-lg hover:text-green-700 transition-colors">
            {product.name}
          </h3>
        </Link>
        <p className="text-green-700 font-bold text-xl mt-2">{formatPrice(product.price)}</p>
        <p className="text-gray-500 text-sm mt-1">Stok: {product.stock} ekor</p>
        <button className="btn-primary w-full mt-4 text-sm">
          Pesan Sekarang
        </button>
      </div>
    </div>
  );
};

export default ProductCard;