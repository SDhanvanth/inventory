import { Item, Category, User, Stock } from '../models/index.js';
import { Op } from 'sequelize';
import logger from '../config/logger.js';

class ItemService {
  async createItem(itemData) {
    try {
      // Generate item code if not provided
      if (!itemData.item_code) {
        itemData.item_code = await this.generateItemCode();
      }
      
      const item = await Item.create(itemData);
      
      return await this.getItemById(item.item_id);
    } catch (error) {
      logger.error('Create item error:', error);
      throw error;
    }
  }

  async getItems({ page, limit, category_id, search, is_active }) {
    try {
      const offset = (page - 1) * limit;
      const where = {};
      
      if (is_active !== undefined) {
        where.is_active = is_active === 'true';
      }
      
      if (category_id) {
        where.category_id = category_id;
      }
      
      if (search) {
        where[Op.or] = [
          { item_name: { [Op.like]: `%${search}%` } },
          { item_code: { [Op.like]: `%${search}%` } },
          { item_description: { [Op.like]: `%${search}%` } }
        ];
      }
      
      const { count, rows } = await Item.findAndCountAll({
        where,
        include: [
          { model: Category },
          { model: User, as: 'creator' }
        ],
        limit,
        offset,
        order: [['created_on', 'DESC']]
      });
      
      return {
        items: rows,
        pagination: {
          total: count,
          page,
          limit,
          totalPages: Math.ceil(count / limit)
        }
      };
    } catch (error) {
      logger.error('Get items error:', error);
      throw error;
    }
  }

  async getItemById(id) {
    try {
      const item = await Item.findByPk(id, {
        include: [
          { model: Category },
          { model: User, as: 'creator' }
        ]
      });
      
      if (!item) {
        throw new Error('Item not found');
      }
      
      // Get stock information
      const stocks = await Stock.findAll({
        where: { item_id: id },
        include: ['Store']
      });
      
      return {
        ...item.toJSON(),
        stocks
      };
    } catch (error) {
      logger.error('Get item by ID error:', error);
      throw error;
    }
  }

  async updateItem(id, updateData) {
    try {
      const item = await Item.findByPk(id);
      
      if (!item) {
        throw new Error('Item not found');
      }
      
      await item.update(updateData);
      
      return await this.getItemById(id);
    } catch (error) {
      logger.error('Update item error:', error);
      throw error;
    }
  }

  async deleteItem(id) {
    try {
      const item = await Item.findByPk(id);
      
      if (!item) {
        throw new Error('Item not found');
      }
      
      // Check if item is used in any quotations or stock
      const stockCount = await Stock.count({ where: { item_id: id } });
      
      if (stockCount > 0) {
        // Soft delete
        await item.update({ is_active: false });
      } else {
        // Hard delete if not used
        await item.destroy();
      }
      
      return true;
    } catch (error) {
      logger.error('Delete item error:', error);
      throw error;
    }
  }

  async getCategories() {
    try {
      const categories = await Category.findAll({
        where: { is_active: true },
        include: [
          {
            model: Category,
            as: 'children',
            where: { is_active: true },
            required: false
          }
        ],
        where: {
          parent_category_id: null
        }
      });
      
      return categories;
    } catch (error) {
      logger.error('Get categories error:', error);
      throw error;
    }
  }

  async generateItemCode() {
    const lastItem = await Item.findOne({
      order: [['item_code', 'DESC']]
    });
    
    let sequence = 1;
    if (lastItem && lastItem.item_code) {
      const match = lastItem.item_code.match(/ITM-(\d+)/);
      if (match) {
        sequence = parseInt(match[1]) + 1;
      }
    }
    
    return `ITM-${String(sequence).padStart(6, '0')}`;
  }
}

export default new ItemService();