import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-gray-800 text-white mt-16">
      <div className="container-custom py-12">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Logo & Deskripsi */}
          <div>
            <h3 className="text-xl font-bold mb-4">
              <span className="text-green-400">Farm</span>
              <span className="text-yellow-400">Store</span>
            </h3>
            <p className="text-gray-400 text-sm">
              Tempat jual beli hewan ternak berkualitas dari peternak terpercaya.
            </p>
          </div>

          {/* Link Cepat */}
          <div>
            <h4 className="font-semibold mb-4">Link Cepat</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link to="/" className="hover:text-white">Beranda</Link></li>
              <li><Link to="/products" className="hover:text-white">Hewan Ternak</Link></li>
              <li><Link to="/contact" className="hover:text-white">Kontak</Link></li>
            </ul>
          </div>

          {/* Informasi */}
          <div>
            <h4 className="font-semibold mb-4">Informasi</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>Tentang Kami</li>
              <li>Kebijakan Privasi</li>
              <li>Syarat & Ketentuan</li>
            </ul>
          </div>

          {/* Kontak */}
          <div>
            <h4 className="font-semibold mb-4">Hubungi Kami</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>📞 +62 812 3456 7890</li>
              <li>✉️ hello@farmstore.id</li>
              <li>📍 Yogyakarta, Indonesia</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400 text-sm">
          <p>&copy; 2025 FarmStore. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;