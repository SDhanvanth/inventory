import sequelize from '../config/database.js';
import User from './User.js';
import UserType from './UserType.js';
import Store from './Store.js';
import RetailerDetails from './RetailerDetails.js';
import Address from './Address.js';
import Item from './Item.js';
import Category from './Category.js';
import Quotation from './Quotation.js';
import QuotationItem from './QuotationItem.js';
import QuotationStatus from './QuotationStatus.js';
import StoreItemRequest from './StoreItemRequest.js';
import RetailerQuotation from './RetailerQuotation.js';
import RetailerQuotationItem from './RetailerQuotationItem.js';
import Stock from './Stock.js';
import UserActivityLog from './UserActivityLog.js';
import QuotationHistory from './QuotationHistory.js';
import Country from './Country.js';
import State from './State.js';
import District from './District.js';
import OTP from './OTP.js';
import EmailTemplate from './EmailTemplate.js';
import EmailLog from './EmailLog.js';

// Define associations
const defineAssociations = () => {
  // User associations
  User.belongsTo(UserType, { foreignKey: 'type_id' });
  UserType.hasMany(User, { foreignKey: 'type_id' });

  // Store associations
  Store.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
  Store.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });
  User.hasOne(Store, { foreignKey: 'user_id' });

  // Retailer associations
  RetailerDetails.belongsTo(User, { foreignKey: 'user_id' });
  User.hasOne(RetailerDetails, { foreignKey: 'user_id' });

  // Address associations
  Address.belongsTo(District, { foreignKey: 'district_id' });
  Address.belongsTo(State, { foreignKey: 'state_id' });
  Address.belongsTo(Country, { foreignKey: 'country_id' });

  // Item associations
  Item.belongsTo(Category, { foreignKey: 'category_id' });
  Item.belongsTo(User, { foreignKey: 'created_by' });
  Category.hasMany(Item, { foreignKey: 'category_id' });
  Category.belongsTo(Category, { as: 'parent', foreignKey: 'parent_category_id' });
  Category.hasMany(Category, { as: 'children', foreignKey: 'parent_category_id' });

  // Quotation associations
  Quotation.belongsTo(QuotationStatus, { foreignKey: 'status_id' });
  Quotation.belongsTo(User, { foreignKey: 'created_by' });
  Quotation.hasMany(QuotationItem, { foreignKey: 'quotation_id' });
  Quotation.hasMany(StoreItemRequest, { foreignKey: 'quotation_id' });
  Quotation.hasMany(RetailerQuotation, { foreignKey: 'quotation_id' });

  // QuotationItem associations
  QuotationItem.belongsTo(Quotation, { foreignKey: 'quotation_id' });
  QuotationItem.belongsTo(Item, { foreignKey: 'item_id' });

  // StoreItemRequest associations
  StoreItemRequest.belongsTo(Store, { foreignKey: 'store_id' });
  StoreItemRequest.belongsTo(Quotation, { foreignKey: 'quotation_id' });
  StoreItemRequest.belongsTo(Item, { foreignKey: 'item_id' });
  StoreItemRequest.belongsTo(User, { foreignKey: 'approved_by' });

  // RetailerQuotation associations
  RetailerQuotation.belongsTo(Quotation, { foreignKey: 'quotation_id' });
  RetailerQuotation.belongsTo(RetailerDetails, { foreignKey: 'retailer_id' });
  RetailerQuotation.hasMany(RetailerQuotationItem, { foreignKey: 'retailer_quotation_id' });

  // RetailerQuotationItem associations
  RetailerQuotationItem.belongsTo(RetailerQuotation, { foreignKey: 'retailer_quotation_id' });
  RetailerQuotationItem.belongsTo(QuotationItem, { foreignKey: 'quotation_item_id' });

  // Stock associations
  Stock.belongsTo(Store, { foreignKey: 'store_id' });
  Stock.belongsTo(Item, { foreignKey: 'item_id' });

  // Location associations
  State.belongsTo(Country, { foreignKey: 'country_id' });
  Country.hasMany(State, { foreignKey: 'country_id' });
  District.belongsTo(State, { foreignKey: 'state_id' });
  State.hasMany(District, { foreignKey: 'state_id' });

  // Activity log associations
  UserActivityLog.belongsTo(User, { foreignKey: 'user_id' });

  // Quotation history associations
  QuotationHistory.belongsTo(Quotation, { foreignKey: 'quotation_id' });
  QuotationHistory.belongsTo(User, { foreignKey: 'changed_by' });

  // OTP associations
  OTP.belongsTo(User, { foreignKey: 'user_id' });
  
  // Email log associations
  EmailLog.belongsTo(User, { foreignKey: 'user_id' });
};

defineAssociations();

export {
  sequelize,
  User,
  UserType,
  Store,
  RetailerDetails,
  Address,
  Item,
  Category,
  Quotation,
  QuotationItem,
  QuotationStatus,
  StoreItemRequest,
  RetailerQuotation,
  RetailerQuotationItem,
  Stock,
  UserActivityLog,
  QuotationHistory,
  Country,
  State,
  District,
  OTP,
  EmailTemplate,
  EmailLog
};