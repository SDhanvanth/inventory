import express from 'express';
import { body, param, query } from 'express-validator';
import itemController from '../controllers/item.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';

const router = express.Router();

router.post('/',
  authenticate,
  authorize('admin'),
  [
    body('item_name').notEmpty().trim(),
    body('category_id').optional().isInt(),
    body('unit_of_measure').optional().trim(),
    body('min_order_quantity').optional().isDecimal()
  ],
  validate,
  itemController.createItem
);

router.get('/',
  authenticate,
  [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('category_id').optional().isInt(),
    query('search').optional().trim(),
    query('is_active').optional().isBoolean()
  ],
  validate,
  itemController.getItems
);

router.get('/categories',
  authenticate,
  itemController.getCategories
);

router.get('/:id',
  authenticate,
  [param('id').isInt()],
  validate,
  itemController.getItemById
);

router.put('/:id',
  authenticate,
  authorize('admin'),
  [
    param('id').isInt(),
    body('item_name').optional().trim(),
    body('category_id').optional().isInt(),
    body('is_active').optional().isBoolean()
  ],
  validate,
  itemController.updateItem
);

router.delete('/:id',
  authenticate,
  authorize('admin'),
  [param('id').isInt()],
  validate,
  itemController.deleteItem
);

export default router;