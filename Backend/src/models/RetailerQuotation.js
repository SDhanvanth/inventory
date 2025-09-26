import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const RetailerQuotation = sequelize.define('RetailerQuotation', {
  retailer_quotation_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  quotation_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'quotation',
      key: 'quotation_id'
    }
  },
  retailer_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'retailer_details',
      key: 'retailer_id'
    }
  },
  status: {
    type: DataTypes.STRING(50),
    defaultValue: 'draft',
    validate: {
      isIn: [['draft', 'submitted', 'revised', 'final']]
    }
  },
  submitted_on: {
    type: DataTypes.DATE
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  total_amount: {
    type: DataTypes.DECIMAL(15, 2)
  },
  currency: {
    type: DataTypes.STRING(10),
    defaultValue: 'INR'
  },
  payment_terms: {
    type: DataTypes.TEXT
  },
  delivery_terms: {
    type: DataTypes.TEXT
  },
  notes: {
    type: DataTypes.TEXT
  }
}, {
  tableName: 'retailer_quotation',
  timestamps: false
});

export default RetailerQuotation;