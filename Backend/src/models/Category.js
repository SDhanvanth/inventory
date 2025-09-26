import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Category = sequelize.define('Category', {
  category_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  category_name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  category_description: {
    type: DataTypes.STRING(255)
  },
  parent_category_id: {
    type: DataTypes.INTEGER,
    references: {
      model: 'category',
      key: 'category_id'
    }
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'category',
  timestamps: false
});

export default Category;