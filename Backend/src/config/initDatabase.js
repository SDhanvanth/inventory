// import sequelize from '../config/database.js';
// import logger from '../config/logger.js';

// // Import models in correct order
// import UserType from '../models/UserType.js';
// import QuotationStatus from '../models/QuotationStatus.js';
// import Category from '../models/Category.js';
// import Country from '../models/Country.js';
// import State from '../models/State.js';
// import District from '../models/District.js';
// import EmailTemplate from '../models/EmailTemplate.js';

// // Then import models with foreign keys
// import User from '../models/User.js';
// import Store from '../models/Store.js';
// import RetailerDetails from '../models/RetailerDetails.js';
// import Item from '../models/Item.js';
// import Quotation from '../models/Quotation.js';
// import QuotationItem from '../models/QuotationItem.js';
// import StoreItemRequest from '../models/StoreItemRequest.js';
// import RetailerQuotation from '../models/RetailerQuotation.js';
// import RetailerQuotationItem from '../models/RetailerQuotationItem.js';
// import Stock from '../models/Stock.js';
// import Address from '../models/Address.js';
// import UserActivityLog from '../models/UserActivityLog.js';
// import QuotationHistory from '../models/QuotationHistory.js';
// import OTP from '../models/OTP.js';
// import EmailLog from '../models/EmailLog.js';

// const initDatabase = async (force = false) => {
//   try {
//     logger.info('Initializing database tables...');
    
//     // Create tables without foreign keys first
//     await UserType.sync({ force });
//     logger.info('✓ UserType table created');
    
//     await QuotationStatus.sync({ force });
//     logger.info('✓ QuotationStatus table created');
    
//     await Category.sync({ force });
//     logger.info('✓ Category table created');
    
//     await Country.sync({ force });
//     logger.info('✓ Country table created');
    
//     await State.sync({ force });
//     logger.info('✓ State table created');
    
//     await District.sync({ force });
//     logger.info('✓ District table created');
    
//     await EmailTemplate.sync({ force });
//     logger.info('✓ EmailTemplate table created');
    
//     // Now create tables with foreign keys
//     await User.sync({ force });
//     logger.info('✓ User table created');
    
//     await Store.sync({ force });
//     logger.info('✓ Store table created');
    
//     await RetailerDetails.sync({ force });
//     logger.info('✓ RetailerDetails table created');
    
//     await Item.sync({ force });
//     logger.info('✓ Item table created');
    
//     await Quotation.sync({ force });
//     logger.info('✓ Quotation table created');
    
//     await QuotationItem.sync({ force });
//     logger.info('✓ QuotationItem table created');
    
//     await StoreItemRequest.sync({ force });
//     logger.info('✓ StoreItemRequest table created');
    
//     await RetailerQuotation.sync({ force });
//     logger.info('✓ RetailerQuotation table created');
    
//     await RetailerQuotationItem.sync({ force });
//     logger.info('✓ RetailerQuotationItem table created');
    
//     await Stock.sync({ force });
//     logger.info('✓ Stock table created');
    
//     await Address.sync({ force });
//     logger.info('✓ Address table created');
    
//     await UserActivityLog.sync({ force });
//     logger.info('✓ UserActivityLog table created');
    
//     await QuotationHistory.sync({ force });
//     logger.info('✓ QuotationHistory table created');
    
//     await OTP.sync({ force });
//     logger.info('✓ OTP table created');
    
//     await EmailLog.sync({ force });
//     logger.info('✓ EmailLog table created');
    
//     logger.info('✅ All database tables created successfully');
    
//     // Import associations after all models are loaded
//     await import('../models/index.js');
//     logger.info('✅ Model associations established');
    
//   } catch (error) {
//     logger.error('Database initialization error:', error);
//     throw error;
//   }
// };

// // Run if called directly
// if (process.argv[1] === new URL(import.meta.url).pathname) {
//   const force = process.argv.includes('--force');
  
//   initDatabase(force)
//     .then(() => {
//       logger.info('Database initialization completed');
//       process.exit(0);
//     })
//     .catch((error) => {
//       logger.error('Database initialization failed:', error);
//       process.exit(1);
//     });
// }

// export default initDatabase;

import sequelize from '../config/database.js';
import logger from '../config/logger.js';
import '../models/index.js'; // imports models & sets associations

const initDatabase = async (force = false) => {
  try {
    logger.info('Synchronizing database...');
    
    // This will create all tables in the correct order, including foreign keys
    await sequelize.sync({ force }); // force: true = drops and recreates all tables
    
    logger.info('✅ Database synchronized successfully');

  } catch (error) {
    logger.error('Database sync error:', error);
    throw error;
  }
};

export default initDatabase;