import React, { useState } from 'react';
import toast from 'react-hot-toast';

const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    toast.success('Pesan Anda telah terkirim! Kami akan menghubungi Anda segera.');
    setFormData({ name: '', email: '', message: '' });
  };

  return (
    <div className="container-custom py-12">
      <h1 className="text-3xl font-bold text-center mb-4">Hubungi Kami</h1>
      <p className="text-center text-gray-600 mb-12">
        Ada pertanyaan? Silakan hubungi tim kami
      </p>

      <div className="grid md:grid-cols-2 gap-12">
        {/* Info Kontak */}
        <div className="bg-gray-50 rounded-lg p-8">
          <h2 className="text-2xl font-semibold mb-6">Informasi Kontak</h2>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="text-2xl">📞</span>
              <div>
                <p className="font-semibold">Telepon</p>
                <p className="text-gray-600">+62 812 3456 7890</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-2xl">✉️</span>
              <div>
                <p className="font-semibold">Email</p>
                <p className="text-gray-600">hello@farmstore.id</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-2xl">📍</span>
              <div>
                <p className="font-semibold">Alamat</p>
                <p className="text-gray-600">Jl. Peternakan No.88, Sleman, Yogyakarta</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-2xl">🕒</span>
              <div>
                <p className="font-semibold">Jam Operasional</p>
                <p className="text-gray-600">Senin - Sabtu: 08.00 - 17.00 WIB</p>
              </div>
            </div>
          </div>
        </div>

        {/* Form Kontak */}
        <div className="bg-white border rounded-lg p-8">
          <h2 className="text-2xl font-semibold mb-6">Kirim Pesan</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-gray-700 mb-2">Nama Lengkap</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full p-3 border rounded-lg focus:outline-none focus:border-green-700"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full p-3 border rounded-lg focus:outline-none focus:border-green-700"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2">Pesan</label>
              <textarea
                rows="4"
                value={formData.message}
                onChange={(e) => setFormData({...formData, message: e.target.value})}
                className="w-full p-3 border rounded-lg focus:outline-none focus:border-green-700"
                required
              ></textarea>
            </div>
            <button type="submit" className="btn-primary w-full">Kirim Pesan</button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;