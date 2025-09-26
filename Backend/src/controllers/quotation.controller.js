import quotationService from '../services/quotation.service.js';
import { QuotationHistory } from '../models/index.js';
import logger from '../config/logger.js';

export const createQuotation = async (req, res, next) => {
  try {
    const quotationData = {
      ...req.body,
      created_by: req.user.user_id
    };
    
    const quotation = await quotationService.createQuotation(quotationData);
    
    await QuotationHistory.create({
      quotation_id: quotation.quotation_id,
      action: 'CREATE',
      new_value: JSON.stringify(quotation),
      changed_by: req.user.user_id
    });

    res.status(201).json({
      message: 'Quotation created successfully',
      quotation
    });
  } catch (error) {
    next(error);
  }
};

export const getQuotations = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, type } = req.query;
    const quotations = await quotationService.getQuotations({
      page: parseInt(page),
      limit: parseInt(limit),
      status,
      type,
      userType: req.user.UserType.type_name,
      userId: req.user.user_id
    });

    res.json(quotations);
  } catch (error) {
    next(error);
  }
};

export const getQuotationById = async (req, res, next) => {
  try {
    const quotation = await quotationService.getQuotationById(
      req.params.id,
      req.user.UserType.type_name,
      req.user.user_id
    );

    res.json(quotation);
  } catch (error) {
    next(error);
  }
};

export const updateQuotation = async (req, res, next) => {
  try {
    const oldQuotation = await quotationService.getQuotationById(req.params.id);
    const updatedQuotation = await quotationService.updateQuotation(
      req.params.id,
      req.body,
      req.user.user_id
    );

    await QuotationHistory.create({
      quotation_id: updatedQuotation.quotation_id,
      action: 'UPDATE',
      old_value: JSON.stringify(oldQuotation),
      new_value: JSON.stringify(updatedQuotation),
      changed_by: req.user.user_id
    });

    res.json({
      message: 'Quotation updated successfully',
      quotation: updatedQuotation
    });
  } catch (error) {
    next(error);
  }
};

export const submitRetailerQuotation = async (req, res, next) => {
  try {
    const retailerQuotation = await quotationService.submitRetailerQuotation({
      quotation_id: req.params.id,
      retailer_id: req.user.RetailerDetail.retailer_id,
      ...req.body
    });

    res.status(201).json({
      message: 'Retailer quotation submitted successfully',
      retailerQuotation
    });
  } catch (error) {
    next(error);
  }
};

export default {
  createQuotation,
  getQuotations,
  getQuotationById,
  updateQuotation,
  submitRetailerQuotation
};