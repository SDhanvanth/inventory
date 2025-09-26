import express from 'express';
import { body, param } from 'express-validator';
import adminController from '../controllers/admin.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';

const router = express.Router();

// Get pending approvals
router.get('/pending-approvals',
  authenticate,
  authorize('admin'),
  adminController.getPendingApprovals
);

// Approve user
router.post('/approve-user/:userId',
  authenticate,
  authorize('admin'),
  [
    param('userId').isInt(),
    body('storeId').optional().isInt()
  ],
  validate,
  adminController.approveUser
);

// Reject user
router.post('/reject-user/:userId',
  authenticate,
  authorize('admin'),
  [
    param('userId').isInt(),
    body('reason').notEmpty()
  ],
  validate,
  adminController.rejectUser
);

// Assign store to user
router.post('/assign-store',
  authenticate,
  authorize('admin'),
  [
    body('userId').isInt(),
    body('storeId').isInt()
  ],
  validate,
  adminController.assignStore
);

// Get unassigned stores
router.get('/unassigned-stores',
  authenticate,
  authorize('admin'),
  adminController.getUnassignedStores
);

export default router;