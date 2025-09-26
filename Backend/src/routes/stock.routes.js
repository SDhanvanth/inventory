import express from 'express';
import { body, param, query } from 'express-validator';
import stockController from '../controllers/stock.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';

const router = express.Router();

router.get('/store/:storeId',
  authenticate,
  authorize('admin', 'store'),
  [
    param('storeId').isInt(),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('item_id').optional().isInt(),
    query('low_stock').optional().isBoolean()
  ],
  validate,
  stockController.getStockByStore
);

router.post('/update',
  authenticate,
  authorize('admin', 'store'),
  [
    body('store_id').isInt(),
    body('item_id').isInt(),
    body('quantity').isDecimal(),
    body('operation').isIn(['add', 'subtract', 'set', 'reserve', 'release'])
  ],
  validate,
  stockController.updateStock
);

router.post('/transfer',
  authenticate,
  authorize('admin'),
  [
    body('from_store_id').isInt(),
    body('to_store_id').isInt(),
    body('item_id').isInt(),
    body('quantity').isDecimal()
  ],
  validate,
  stockController.transferStock
);

router.get('/report',
  authenticate,
  authorize('admin', 'store'),
  [
    query('store_id').optional().isInt(),
    query('category_id').optional().isInt(),
    query('format').optional().isIn(['json', 'csv'])
  ],
  validate,
  stockController.getStockReport
);

router.post('/levels',
  authenticate,
  authorize('admin', 'store'),
  [
    body('store_id').isInt(),
    body('item_id').isInt(),
    body('min_stock_level').optional().isDecimal(),
    body('max_stock_level').optional().isDecimal()
  ],
  validate,
  stockController.setStockLevels
);

export default router;