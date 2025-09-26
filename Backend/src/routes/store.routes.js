import express from 'express';
import { body, param } from 'express-validator';
import storeController from '../controllers/store.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';

const router = express.Router();

router.post('/',
  authenticate,
  authorize('admin'),
  [
    body('user_id').isInt(),
    body('store_name').notEmpty(),
    body('email_primary').isEmail()
  ],
  validate,
  storeController.createStore
);

router.get('/',
  authenticate,
  authorize('admin'),
  storeController.getStores
);

router.get('/:id',
  authenticate,
  [param('id').isInt()],
  validate,
  storeController.getStoreById
);

router.put('/:id',
  authenticate,
  authorize('admin', 'store'),
  [param('id').isInt()],
  validate,
  storeController.updateStore
);

export default router;