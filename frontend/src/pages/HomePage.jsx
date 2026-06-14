import React from 'react';
import { Link } from 'react-router-dom';
import { FiTruck, FiShield, FiAward, FiUsers } from 'react-icons/fi';
import landing from '../assets/landing.jpeg';

const HomePage = () => {
  const features = [
    { icon: <FiShield className="text-4xl text-green-700" />, title: 'Vaksin Lengkap', desc: 'Semua hewan divaksin dan sehat' },
    { icon: <FiTruck className="text-4xl text-green-700" />, title: 'Gratis Pengiriman', desc: 'Area Jabodetabek' },
    { icon: <FiAward className="text-4xl text-green-700" />, title: 'Garansi Sehat', desc: '30 hari garansi kesehatan' },
    { icon: <FiUsers className="text-4xl text-green-700" />, title: 'Pendampingan', desc: 'Konsultasi gratis pasca beli' },
  ];

  const testimonials = [
    { name: 'Bu Rahma', text: 'Kambing etawa sehat dan gemuk, pengiriman cepat!', role: 'Peternak' },
    { name: 'Pak Joko', text: 'Ayam pedaging produktif, untung meningkat 40%', role: 'UMKM Ayam' },
    { name: 'Bu Lina', text: 'Bebek petelur kualitas terbaik, telur besar-besar', role: 'Pengusaha Telur Asin' },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-green-50 to-yellow-50 py-16">
        <div className="container-custom">
          <div className="flex flex-col md:flex-row items-center justify-between gap-12">
            <div className="flex-1 text-center md:text-left">
              <div className="inline-block bg-green-100 text-green-700 px-4 py-1 rounded-full text-sm mb-4">
                🐄 peternak terpercaya
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
                Hewan Ternak Sehat & <span className="text-green-700">Berkualitas</span>
              </h1>
              <p className="text-gray-600 mb-8 text-lg">
                Dapatkan sapi, kambing, domba, ayam pedaging, ayam petelur, dan bebek 
                dari peternak lokal dengan harga terbaik.
              </p>
              <Link to="/products" className="btn-primary inline-block">
                Lihat Koleksi →
              </Link>
            </div>
            <div className="flex-1">
              <img 
                src={landing} 
                alt="Hewan Ternak" 
                className="rounded-2xl shadow-xl w-full h-80 object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16">
        <div className="container-custom">
          <h2 className="text-3xl font-bold text-center mb-12">Mengapa Memilih Kami?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, idx) => (
              <div key={idx} className="text-center p-6 bg-gray-50 rounded-2xl hover:shadow-lg transition">
                <div className="flex justify-center mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-gray-50 py-16">
        <div className="container-custom">
          <h2 className="text-3xl font-bold text-center mb-12">Apa Kata Pelanggan?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, idx) => (
              <div key={idx} className="bg-white p-6 rounded-2xl shadow-md">
                <p className="text-gray-600 mb-4 italic">"{testimonial.text}"</p>
                <div className="font-semibold text-green-700">{testimonial.name}</div>
                <div className="text-sm text-gray-500">{testimonial.role}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;