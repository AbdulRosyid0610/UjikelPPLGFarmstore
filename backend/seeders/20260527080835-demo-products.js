'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.bulkInsert('Products', [
      {
        name: 'Sapi Limousin Unggul',
        slug: 'sapi-limousin-unggul',
        price: 25000000,
        stock: 5,
        description: 'Sapi Limousin jantan berbobot besar, sangat cocok untuk kurban maupun budidaya.',
        image: 'sapi_limousin.jpg',
        weight: 650.50,
        age: '2 Tahun',
        categoryId: 1, // Sapi
        isAvailable: true,
        viewCount: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Kambing Etawa Jantan',
        slug: 'kambing-etawa-jantan',
        price: 3500000,
        stock: 10,
        description: 'Kambing Etawa ras murni dengan tinggi badan proporsional dan sehat.',
        image: 'kambing_etawa.jpg',
        weight: 45.00,
        age: '1.5 Tahun',
        categoryId: 2, // Kambing
        isAvailable: true,
        viewCount: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Domba Garut Super',
        slug: 'domba-garut-super',
        price: 4500000,
        stock: 8,
        description: 'Domba Garut asli dengan tanduk besar dan tangguh.',
        image: 'domba_garut.jpg',
        weight: 55.20,
        age: '1.8 Tahun',
        categoryId: 3, // Domba
        isAvailable: true,
        viewCount: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Ayam Kampung Asli',
        slug: 'ayam-kampung-asli',
        price: 90000,
        stock: 50,
        description: 'Ayam kampung organik, dipelihara secara bebas (free-range).',
        image: 'ayam_kampung.jpg',
        weight: 1.50,
        age: '6 Bulan',
        categoryId: 4, // Ayam
        isAvailable: true,
        viewCount: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Bebek Peking Pedaging',
        slug: 'bebek-peking-pedaging',
        price: 75000,
        stock: 40,
        description: 'Bebek Peking sehat berbobot mantap untuk konsumsi.',
        image: 'bebek_peking.jpg',
        weight: 2.20,
        age: '4 Bulan',
        categoryId: 5, // Bebek
        isAvailable: true,
        viewCount: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  },

  down: async (queryInterface) => {
    await queryInterface.bulkDelete('Products', null, {});
  }
};
