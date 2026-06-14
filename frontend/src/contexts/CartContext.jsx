import React, { createContext, useState, useContext, useEffect } from 'react';
import { useAuth } from './AuthContext'; // 1. Import AuthContext untuk tahu siapa yang login

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const { user } = useAuth(); // 2. Ambil data user yang sedang aktif

  // Buat nama key localStorage yang unik untuk setiap user (misal: cart_ocid)
  const cartKey = user ? `cart_${user.id || user.username}` : 'cart_guest';

  // 3. Load data keranjang spesifik berdasarkan user yang login
  useEffect(() => {
    if (user) {
      const savedCart = localStorage.getItem(cartKey);
      if (savedCart) {
        setCartItems(JSON.parse(savedCart));
      } else {
        setCartItems([]); // Jika user baru login dan belum punya data, kosongkan keranjang
      }
    } else {
      setCartItems([]); // Jika tidak ada user (logout), kosongkan keranjang di layar
    }
  }, [user, cartKey]);

  // 4. Simpan data keranjang hanya untuk user yang sedang aktif
  useEffect(() => {
    if (user && cartItems.length > 0) {
      localStorage.setItem(cartKey, JSON.stringify(cartItems));
    } else if (user && cartItems.length === 0) {
      localStorage.removeItem(cartKey); // Hapus key jika keranjang kosong
    }
  }, [cartItems, user, cartKey]);

  const addToCart = (product, quantity = 1) => {
    setCartItems(prevItems => {
      const existingItem = prevItems.find(item => item.id === product.id);
      
      if (existingItem) {
        return prevItems.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        return [...prevItems, { ...product, quantity }];
      }
    });
  };

  const removeFromCart = (productId) => {
    setCartItems(prevItems => {
      const updated = prevItems.filter(item => item.id !== productId);
      if (updated.length === 0 && user) {
        localStorage.removeItem(cartKey);
      }
      return updated;
    });
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCartItems(prevItems =>
      prevItems.map(item =>
        item.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
    if (user) {
      localStorage.removeItem(cartKey); // Bersihkan storage milik user tersebut jika checkout sukses
    }
  };

  const getTotalItems = () => {
    // Jika tidak ada user log in, paksa kembalikan angka 0 agar notifikasi navbar bersih
    if (!user) return 0; 
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  const getTotalPrice = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  return (
    <CartContext.Provider value={{
      cartItems,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      getTotalItems,
      getTotalPrice
    }}>
      {children}
    </CartContext.Provider>
  );
};