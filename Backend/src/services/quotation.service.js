import { 
  Quotation, 
  QuotationItem, 
  Item, 
  Store, 
  RetailerQuotation,
  RetailerQuotationItem,
  QuotationStatus,
  User,
  RetailerDetails
} from '../models/index.js';
import { Op } from 'sequelize';
import sequelize from '../config/database.js';
import logger from '../config/logger.js';
import { notifyQuotationCreated, notifyQuotationAwarded } from '../hooks/notifications.js';

class QuotationService {
  async createQuotation(quotationData) {
    const transaction = await sequelize.transaction();
    
    try {
      const { items, ...quotationInfo } = quotationData;
      
      // Generate quotation number
      quotationInfo.quotation_number = await this.generateQuotationNumber();
      
      // Create quotation
      const quotation = await Quotation.create(quotationInfo, { transaction });
      
      // Create quotation items
      if (items && items.length > 0) {
        const quotationItems = items.map(item => ({
          ...item,
          quotation_id: quotation.quotation_id
        }));
        await QuotationItem.bulkCreate(quotationItems, { transaction });
      }
      
      await transaction.commit();
      
      const createdQuotation = await this.getQuotationById(quotation.quotation_id);
      
      // Send notifications if published
      if (createdQuotation.status_id === 2) { // Published status
        await notifyQuotationCreated(createdQuotation);
      }
      
      return createdQuotation;
    } catch (error) {
      await transaction.rollback();
      logger.error('Create quotation error:', error);
      throw error;
    }
  }

  async getQuotations({ page, limit, status, type, userType, userId }) {
    try {
      const offset = (page - 1) * limit;
      const where = { is_active: true };
      
      if (status) where.status_id = status;
      if (type) where.quotation_type = type;
      
      // Apply user-specific filters
      if (userType === 'store') {
        const store = await Store.findOne({ where: { user_id: userId } });
        if (store) {
          where.created_by = userId;
        }
      }
      
      const { count, rows } = await Quotation.findAndCountAll({
        where,
        include: [
          { model: QuotationStatus },
          { model: User, as: 'creator' },
          { 
            model: QuotationItem,
            include: [{ model: Item }]
          }
        ],
        limit,
        offset,
        order: [['created_on', 'DESC']]
      });
      
      return {
        quotations: rows,
        pagination: {
          total: count,
          page,
          limit,
          totalPages: Math.ceil(count / limit)
        }
      };
    } catch (error) {
      logger.error('Get quotations error:', error);
      throw error;
    }
  }

  async getQuotationById(id, userType = null, userId = null) {
    try {
      const quotation = await Quotation.findByPk(id, {
        include: [
          { model: QuotationStatus },
          { model: User, as: 'creator' },
          { 
            model: QuotationItem,
            include: [{ model: Item }]
          },
          {
            model: RetailerQuotation,
            include: [
              { model: RetailerQuotationItem },
              { model: RetailerDetails }
            ]
          }
        ]
      });
      
      if (!quotation) {
        throw new Error('Quotation not found');
      }
      
      // Check access permissions
      if (userType === 'store' && quotation.created_by !== userId) {
        throw new Error('Access denied');
      }
      
      return quotation;
    } catch (error) {
      logger.error('Get quotation by ID error:', error);
      throw error;
    }
  }

  async updateQuotation(id, updateData, userId) {
    const transaction = await sequelize.transaction();
    
    try {
      const quotation = await Quotation.findByPk(id);
      
      if (!quotation) {
        throw new Error('Quotation not found');
      }
      
      await quotation.update(updateData, { transaction });
      
      await transaction.commit();
      
      return await this.getQuotationById(id);
    } catch (error) {
      await transaction.rollback();
      logger.error('Update quotation error:', error);
            throw error;
    }
  }

  async publishQuotation(id) {
    try {
      const quotation = await Quotation.findByPk(id);
      
      if (!quotation) {
        throw new Error('Quotation not found');
      }
      
      const publishedStatus = await QuotationStatus.findOne({
        where: { status_name: 'published' }
      });
      
      await quotation.update({ status_id: publishedStatus.status_id });
      
      // Send notifications to retailers
      await notifyQuotationCreated(quotation);
      
      return await this.getQuotationById(id);
    } catch (error) {
      logger.error('Publish quotation error:', error);
      throw error;
    }
  }

  async closeQuotation(id) {
    try {
      const quotation = await Quotation.findByPk(id);
      
      if (!quotation) {
        throw new Error('Quotation not found');
      }
      
      const closedStatus = await QuotationStatus.findOne({
        where: { status_name: 'closed' }
      });
      
      await quotation.update({ status_id: closedStatus.status_id });
      
      return await this.getQuotationById(id);
    } catch (error) {
      logger.error('Close quotation error:', error);
      throw error;
    }
  }

  async awardQuotation(quotationId, retailerId, userId) {
    const transaction = await sequelize.transaction();
    
    try {
      const quotation = await Quotation.findByPk(quotationId);
      
      if (!quotation) {
        throw new Error('Quotation not found');
      }
      
      // Update quotation status to awarded
      const awardedStatus = await QuotationStatus.findOne({
        where: { status_name: 'awarded' }
      });
      
      await quotation.update({ status_id: awardedStatus.status_id }, { transaction });
      
      // Update retailer quotation as winner
      await RetailerQuotation.update(
        { status: 'awarded' },
        {
          where: {
            quotation_id: quotationId,
            retailer_id: retailerId
          },
          transaction
        }
      );
      
      // Update other retailer quotations as not selected
      await RetailerQuotation.update(
        { status: 'not_selected' },
        {
          where: {
            quotation_id: quotationId,
            retailer_id: { [Op.ne]: retailerId }
          },
          transaction
        }
      );
      
      await transaction.commit();
      
      // Send notifications
      await notifyQuotationAwarded(quotation, retailerId);
      
      return quotation;
    } catch (error) {
      await transaction.rollback();
      logger.error('Award quotation error:', error);
      throw error;
    }
  }

  async submitRetailerResponse(id, responseData) {
    const transaction = await sequelize.transaction();
    
    try {
      const { quotation_id, retailer_id, items, ...quotationData } = responseData;
      
      // Check if retailer already responded
      const existingResponse = await RetailerQuotation.findOne({
        where: {
          quotation_id: id,
          retailer_id
        }
      });
      
      let retailerQuotation;
      
      if (existingResponse) {
        // Update existing response
        await existingResponse.update({
          ...quotationData,
          status: 'submitted',
          submitted_on: new Date()
        }, { transaction });
        
        retailerQuotation = existingResponse;
        
        // Delete existing items
        await RetailerQuotationItem.destroy({
          where: { retailer_quotation_id: existingResponse.retailer_quotation_id },
          transaction
        });
      } else {
        // Create new response
        retailerQuotation = await RetailerQuotation.create({
          quotation_id: id,
          retailer_id,
          ...quotationData,
          status: 'submitted',
          submitted_on: new Date()
        }, { transaction });
      }
      
      // Create retailer quotation items
      if (items && items.length > 0) {
        const retailerItems = items.map(item => ({
          ...item,
          retailer_quotation_id: retailerQuotation.retailer_quotation_id
        }));
        await RetailerQuotationItem.bulkCreate(retailerItems, { transaction });
      }
      
      await transaction.commit();
      
      return retailerQuotation;
    } catch (error) {
      await transaction.rollback();
      logger.error('Submit retailer quotation error:', error);
      throw error;
    }
  }

  async getRetailerResponses(quotationId) {
    try {
      const responses = await RetailerQuotation.findAll({
        where: { quotation_id: quotationId },
        include: [
          {
            model: RetailerDetails,
            include: [{ model: User }]
          },
          {
            model: RetailerQuotationItem,
            include: [{ model: QuotationItem }]
          }
        ],
        order: [['submitted_on', 'DESC']]
      });
      
      return responses;
    } catch (error) {
      logger.error('Get retailer responses error:', error);
      throw error;
    }
  }

  async getQuotationItems(quotationId) {
    try {
      const items = await QuotationItem.findAll({
        where: { quotation_id: quotationId },
        include: [{ model: Item }]
      });
      
      return items;
    } catch (error) {
      logger.error('Get quotation items error:', error);
      throw error;
    }
  }

  async addQuotationItem(quotationId, itemData) {
    try {
      const item = await QuotationItem.create({
        quotation_id: quotationId,
        ...itemData
      });
      
      return item;
    } catch (error) {
      logger.error('Add quotation item error:', error);
      throw error;
    }
  }

  async updateQuotationItem(quotationId, itemId, itemData) {
    try {
      const item = await QuotationItem.findOne({
        where: {
          quotation_id: quotationId,
          quotation_item_id: itemId
        }
      });
      
      if (!item) {
        throw new Error('Quotation item not found');
      }
      
      await item.update(itemData);
      
      return item;
    } catch (error) {
      logger.error('Update quotation item error:', error);
      throw error;
    }
  }

  async deleteQuotationItem(quotationId, itemId) {
    try {
      const result = await QuotationItem.destroy({
        where: {
          quotation_id: quotationId,
          quotation_item_id: itemId
        }
      });
      
      if (result === 0) {
        throw new Error('Quotation item not found');
      }
      
      return { success: true };
    } catch (error) {
      logger.error('Delete quotation item error:', error);
      throw error;
    }
  }

  async getQuotationStatuses() {
    try {
      const statuses = await QuotationStatus.findAll({
        order: [['status_order', 'ASC']]
      });
      
      return statuses;
    } catch (error) {
      logger.error('Get quotation statuses error:', error);
      throw error;
    }
  }

  async generateQuotationNumber() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    
    const lastQuotation = await Quotation.findOne({
      where: {
        quotation_number: {
          [Op.like]: `QT-${year}${month}%`
        }
      },
      order: [['quotation_number', 'DESC']]
    });
    
    let sequence = 1;
    if (lastQuotation) {
      const lastNumber = lastQuotation.quotation_number;
      const lastSequence = parseInt(lastNumber.split('-')[2]);
      sequence = lastSequence + 1;
    }
    
    return `QT-${year}${month}-${String(sequence).padStart(4, '0')}`;
  }
}

export default new QuotationService();