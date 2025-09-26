import express from 'express';
import { body, param, query } from 'express-validator';
import quotationController from '../controllers/quotation.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';

const router = express.Router();

router.post('/',
  authenticate,
  authorize('admin', 'store'),
  [
    body('quotation_name').notEmpty(),
    body('validity_until').isISO8601(),
    body('items').isArray()
  ],
  validate,
  quotationController.createQuotation
);

router.get('/',
  authenticate,
  [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 })
  ],
  validate,
  quotationController.getQuotations
);

router.get('/:id',
  authenticate,
  [param('id').isInt()],
  validate,
  quotationController.getQuotationById
);

router.put('/:id',
  authenticate,
  authorize('admin', 'store'),
  [param('id').isInt()],
  validate,
  quotationController.updateQuotation
);

router.post('/:id/retailer-response',
  authenticate,
  authorize('retailer'),
  [
    param('id').isInt(),
    body('items').isArray(),
    body('payment_terms').notEmpty()
  ],
  validate,
  quotationController.submitRetailerQuotation
);

export default router;