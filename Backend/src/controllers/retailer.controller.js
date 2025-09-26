import retailerService from '../services/retailer.service.js';
import { UserActivityLog } from '../models/index.js';

export const createRetailer = async (req, res, next) => {
  try {
    const retailerData = req.body;
    const retailer = await retailerService.createRetailer(retailerData);
    
    await UserActivityLog.create({
      user_id: req.user.user_id,
      activity_type: 'CREATE_RETAILER',
      activity_description: `Created retailer: ${retailer.retailer_name}`,
      ip_address: req.ip,
      user_agent: req.get('user-agent')
    });

    res.status(201).json({
      message: 'Retailer created successfully',
      retailer
    });
  } catch (error) {
    next(error);
  }
};

export const getRetailers = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search, is_active } = req.query;
    const retailers = await retailerService.getRetailers({
      page: parseInt(page),
      limit: parseInt(limit),
      search,
      is_active
    });
    res.json(retailers);
  } catch (error) {
    next(error);
  }
};

export const getRetailerById = async (req, res, next) => {
  try {
    const retailer = await retailerService.getRetailerById(req.params.id);
    res.json(retailer);
  } catch (error) {
    next(error);
  }
};

export const updateRetailer = async (req, res, next) => {
  try {
    const retailer = await retailerService.updateRetailer(req.params.id, req.body);
    
    await UserActivityLog.create({
      user_id: req.user.user_id,
      activity_type: 'UPDATE_RETAILER',
      activity_description: `Updated retailer: ${retailer.retailer_name}`,
      ip_address: req.ip,
      user_agent: req.get('user-agent')
    });

    res.json({
      message: 'Retailer updated successfully',
      retailer
    });
  } catch (error) {
    next(error);
  }
};

export const getRetailerQuotations = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const quotations = await retailerService.getRetailerQuotations({
      retailer_id: req.params.id,
      page: parseInt(page),
      limit: parseInt(limit),
      status
    });
    res.json(quotations);
  } catch (error) {
    next(error);
  }
};

export const getRetailerProfile = async (req, res, next) => {
  try {
    const profile = await retailerService.getRetailerProfile(req.user.user_id);
    res.json(profile);
  } catch (error) {
    next(error);
  }
};

export default {
  createRetailer,
  getRetailers,
  getRetailerById,
  updateRetailer,
  getRetailerQuotations,
  getRetailerProfile
};