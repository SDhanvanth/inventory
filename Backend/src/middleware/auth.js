import jwt from 'jsonwebtoken';
import config from '../config/config.js';
import { User, UserType } from '../models/index.js';
import logger from '../config/logger.js';

export const authenticate = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      throw new Error();
    }

    const decoded = jwt.verify(token, config.jwt.secret);
    const user = await User.findOne({
      where: { user_id: decoded.id, is_active: true },
      include: [{ model: UserType }]
    });

    if (!user) {
      throw new Error();
    }

    req.user = user;
    req.token = token;
    next();
  } catch (error) {
    logger.error('Authentication error:', error);
    res.status(401).json({ error: 'Please authenticate' });
  }
};

export const authorize = (...allowedTypes) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const userType = req.user.UserType.type_name;
    if (!allowedTypes.includes(userType)) {
      logger.warn(`Unauthorized access attempt by user ${req.user.user_id} with type ${userType}`);
      return res.status(403).json({ error: 'Access denied' });
    }

    next();
  };
};