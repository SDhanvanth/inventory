import { User, UserType, Store, RetailerDetails } from '../models/index.js';
import authService from '../services/auth.service.js';
import emailService from '../services/email.service.js';
import logger from '../config/logger.js';

export const getPendingApprovals = async (req, res, next) => {
  try {
    const pendingUsers = await User.findAll({
      where: {
        is_approved: false,
        is_active: true,
        email_verified: true
      },
      include: [
        { model: UserType },
        { model: Store },
        { model: RetailerDetails }
      ],
      order: [['created_on', 'DESC']]
    });

    res.json({
      pendingUsers,
      count: pendingUsers.length
    });
  } catch (error) {
    next(error);
  }
};

export const approveUser = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { storeId } = req.body;
    
    const user = await authService.approveUser(userId, req.user.user_id, storeId);
    
    // Send approval email
    await emailService.sendAccountStatusChange(user, 'approved');
    
    res.json({
      message: 'User approved successfully',
      user
    });
  } catch (error) {
    next(error);
  }
};

export const rejectUser = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { reason } = req.body;
    
    const user = await authService.rejectUser(userId, req.user.user_id, reason);
    
    // Send rejection email
    await emailService.sendAccountStatusChange(user, 'rejected', reason);
    
    res.json({
      message: 'User rejected',
      user
    });
  } catch (error) {
    next(error);
  }
};

export const assignStore = async (req, res, next) => {
  try {
    const { userId, storeId } = req.body;
    
    // Check if user is a store type
    const user = await User.findByPk(userId, {
      include: [{ model: UserType }]
    });
    
    if (!user || user.UserType.type_name !== 'store') {
      return res.status(400).json({ error: 'Invalid user or user is not a store type' });
    }
    
    // Update store with user
    await Store.update(
      { user_id: userId },
      { where: { store_id: storeId } }
    );
    
    res.json({
      message: 'Store assigned successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const getUnassignedStores = async (req, res, next) => {
  try {
    const unassignedStores = await Store.findAll({
      where: {
        user_id: null,
        is_active: true
      }
    });
    
    res.json({
      stores: unassignedStores,
      count: unassignedStores.length
    });
  } catch (error) {
    next(error);
  }
};

export default {
  getPendingApprovals,
  approveUser,
  rejectUser,
  assignStore,
  getUnassignedStores
};