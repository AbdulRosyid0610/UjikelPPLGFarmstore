import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

const API_URL = 'http://localhost:5000/api';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      fetchUser(token);
    } else {
      setLoading(false);
    }
  }, []);

  const fetchUser = async (token) => {
    try {
      const response = await axios.get(`${API_URL}/auth/profile`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      // Menyeragamkan ekstraksi data profile user dari response API
      const userData = response.data?.data?.user || response.data?.data || response.data;
      setUser(userData);
    } catch (error) {
      console.error('Gagal mengambil data profile:', error);
      localStorage.removeItem('token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (credentials) => {
    try {
      const response = await axios.post(`${API_URL}/auth/login`, credentials);
      const { token, user: loggedInUser } = response.data.data;

      localStorage.setItem('token', token);
      setUser(loggedInUser);

      return { success: true, user: loggedInUser };
    } catch (error) {
      const message = error.response?.data?.message || 'Login gagal';
      return { success: false, message };
    }
  };

 const register = async (userData) => {
    try {
      // Mengirim data ke backend
      const response = await axios.post(`${API_URL}/auth/register`, userData);
      return { success: true, data: response.data };
    } catch (error) {
      // --- LOG INI SANGAT PENTING ---
      // Ini akan menampilkan alasan spesifik kenapa server menolak (error 400)
      console.log('--- Detail Error Registrasi ---');
      console.log('Status:', error.response?.status);
      console.log('Data Error dari Server:', error.response?.data);
      console.log('Payload yang dikirim:', userData);
      // ------------------------------

      const message = error.response?.data?.message || 'Registrasi gagal';
      return { success: false, message };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  // Evaluasi dinamis role admin
  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        isAdmin
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};