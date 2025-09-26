import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Quotation = sequelize.define('Quotation', {
  quotation_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  quotation_number: {
    type: DataTypes.STRING(50),
    unique: true
  },
  quotation_name: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  quotation_type: {
    type: DataTypes.STRING(50)
  },
  status_id: {
    type: DataTypes.INTEGER,
    references: {
      model: 'quotation_status',
      key: 'status_id'
    }
  },
  created_by: {
    type: DataTypes.INTEGER,
    references: {
      model: 'user',
      key: 'user_id'
    }
  },
  validity_from: {
    type: DataTypes.DATE
  },
  validity_until: {
    type: DataTypes.DATE,
    allowNull: false
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  notes: {
    type: DataTypes.TEXT
  }
}, {
  tableName: 'quotation',
  // ✅ ADDED: Database indexes for performance-critical fields
  indexes: [
    {
      name: 'idx_quotation_status',
      fields: ['status_id']
    },
    {
      name: 'idx_quotation_created_by',
      fields: ['created_by']
    },
    {
      name: 'idx_quotation_validity',
      fields: ['validity_until']
    }
  ]
});

export default Quotation;