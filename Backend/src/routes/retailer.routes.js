import express from 'express';
import { body, param, query } from 'express-validator';
import retailerController from '../controllers/retailer.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';

const router = express.Router();

router.post('/',
  authenticate,
  authorize('admin'),
  [
    body('user.username').notEmpty().trim(),
    body('user.email').isEmail(),
    body('user.password').isLength({ min: 6 }),
    body('retailer_name').notEmpty().trim(),
    body('owner_name').notEmpty().trim()
  ],
  validate,
  retailerController.createRetailer
);

router.get('/',
  authenticate,
  authorize('admin'),
  [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('search').optional().trim(),
    query('is_active').optional().isBoolean()
  ],
  validate,
  retailerController.getRetailers
);

router.get('/profile',
  authenticate,
  authorize('retailer'),
  retailerController.getRetailerProfile
);

router.get('/:id',
  authenticate,
  authorize('admin'),
  [param('id').isInt()],
  validate,
  retailerController.getRetailerById
);

router.put('/:id',
  authenticate,
  authorize('admin', 'retailer'),
  [
    param('id').isInt(),
    body('retailer_name').optional().trim(),
    body('is_active').optional().isBoolean()
  ],
  validate,
  retailerController.updateRetailer
);

router.get('/:id/quotations',
  authenticate,
  [
    param('id').isInt(),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('status').optional().trim()
  ],
  validate,
  retailerController.getRetailerQuotations
);

export default router;