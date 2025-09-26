import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const RetailerQuotationItem = sequelize.define('RetailerQuotationItem', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  retailer_quotation_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'retailer_quotation',
      key: 'retailer_quotation_id'
    }
  },
  quotation_item_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'quotation_item',
      key: 'quotation_item_id'
    }
  },
  unit_price: {
    type: DataTypes.DECIMAL(15, 4),
    allowNull: false
  },
  quantity: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  discount_percentage: {
    type: DataTypes.DECIMAL(5, 2),
    defaultValue: 0
  },
  tax_percentage: {
    type: DataTypes.DECIMAL(5, 2),
    defaultValue: 0
  },
  total_amount: {
    type: DataTypes.DECIMAL(15, 2)
  },
  notes: {
    type: DataTypes.TEXT
  }
}, {
  tableName: 'retailer_quotation_item',
  timestamps: false,
  hooks: {
    beforeSave: (instance) => {
      const subtotal = instance.unit_price * instance.quantity;
      const discount = subtotal * (instance.discount_percentage / 100);
      const afterDiscount = subtotal - discount;
      const tax = afterDiscount * (instance.tax_percentage / 100);
      instance.total_amount = afterDiscount + tax;
    }
  }
});

export default RetailerQuotationItem;