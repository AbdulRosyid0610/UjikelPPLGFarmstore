'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.bulkInsert('Categories', [
      {
        id: 1,
        name: 'Sapi',
        slug: 'sapi',
        icon: '🐄',
        description: 'Sapi pedaging dan perah',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 2,
        name: 'Kambing',
        slug: 'kambing',
        icon: '🐐',
        description: 'Kambing etawa dan jawarandu',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 3,
        name: 'Domba',
        slug: 'domba',
        icon: '🐑',
        description: 'Domba garut dan merino',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 4,
        name: 'Ayam',
        slug: 'ayam',
        icon: '🐔',
        description: 'Ayam pedaging dan petelur',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 5,
        name: 'Bebek',
        slug: 'bebek',
        icon: '🦆',
        description: 'Bebek petelur dan pedaging',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  },

  down: async (queryInterface) => {
    await queryInterface.bulkDelete('Categories', null, {});
  }
};