'use strict';
const bcrypt = require('bcryptjs');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const adminPassword = await bcrypt.hash('admin123', 10);
    const userPassword = await bcrypt.hash('user123', 10);
    
    await queryInterface.bulkInsert('Users', [
      {
        username: 'admin',
        email: 'admin@farmstore.com',
        password: adminPassword,
        fullname: 'Administrator FarmStore',
        phone: '081234567890',
        address: 'Jl. Peternakan No. 1, Kota Bandung',
        role: 'admin',
        avatar: null,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        username: 'user',
        email: 'user@farmstore.com',
        password: userPassword,
        fullname: 'Budi Santoso',
        phone: '081234567891',
        address: 'Jl. Padang Rumput No. 12, Sleman',
        role: 'user',
        avatar: null,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  },
  down: async (queryInterface) => {
    await queryInterface.bulkDelete('Users', null, {});
  }
};