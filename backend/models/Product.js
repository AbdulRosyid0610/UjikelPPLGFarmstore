const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Product = sequelize.define('Product', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    slug: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true
    },
    price: {
      type: DataTypes.DECIMAL(15, 0),
      allowNull: false
    },
    stock: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    description: {
      type: DataTypes.TEXT
    },
    image: {
      type: DataTypes.STRING(255)
    },
    // COMMENT DULU BAGIAN INI
    // images: {
    //   type: DataTypes.TEXT,
    //   get() {
    //     const raw = this.getDataValue('images');
    //     return raw ? JSON.parse(raw) : [];
    //   },
    //   set(val) {
    //     this.setDataValue('images', JSON.stringify(val));
    //   }
    // },
    weight: {
      type: DataTypes.DECIMAL(10, 2)
    },
    age: {
      type: DataTypes.STRING(20)
    },
    categoryId: {
      type: DataTypes.INTEGER
    },
    isAvailable: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    viewCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    }
  });

  Product.associate = (models) => {
    Product.belongsTo(models.Category, { foreignKey: 'categoryId', as: 'category' });
    Product.hasMany(models.Order, { foreignKey: 'productId', as: 'orders' });
  };

  return Product;
};