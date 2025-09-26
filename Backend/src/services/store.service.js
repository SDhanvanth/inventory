import { Store, User, Address } from '../models/index.js';
import { Op } from 'sequelize';
import logger from '../config/logger.js';

class StoreService {
  async createStore(storeData) {
    try {
      const { address, ...storeInfo } = storeData;
      
      // Generate store code
      storeInfo.store_code = await this.generateStoreCode();
      
      // Create store
      const store = await Store.create(storeInfo);
      
      // Create address if provided
      if (address) {
        await Address.create({
          entity_type: 'store',
          entity_id: store.store_id,
          address_type: 'primary',
          ...address
        });
      }
      
      return await this.getStoreById(store.store_id);
    } catch (error) {
      logger.error('Create store error:', error);
      throw error;
    }
  }

  async getStores({ page, limit, search }) {
    try {
      const offset = (page - 1) * limit;
      const where = { is_active: true };
      
      if (search) {
        where[Op.or] = [
          { store_name: { [Op.like]: `%${search}%` } },
          { store_code: { [Op.like]: `%${search}%` } }
        ];
      }
      
      const { count, rows } = await Store.findAndCountAll({
        where,
        include: [
          { model: User, as: 'user' },
          { model: User, as: 'creator' }
        ],
        limit,
        offset,
        order: [['created_on', 'DESC']]
      });
      
      return {
        stores: rows,
        pagination: {
          total: count,
          page,
          limit,
          totalPages: Math.ceil(count / limit)
        }
      };
    } catch (error) {
      logger.error('Get stores error:', error);
      throw error;
    }
  }

  async getStoreById(id) {
    try {
      const store = await Store.findByPk(id, {
        include: [
          { model: User, as: 'user' },
          { model: User, as: 'creator' }
        ]
      });
      
      if (!store) {
        throw new Error('Store not found');
      }
      
      // Get addresses
      const addresses = await Address.findAll({
        where: {
          entity_type: 'store',
          entity_id: id
        }
      });
      
      return {
        ...store.toJSON(),
        addresses
      };
    } catch (error) {
      logger.error('Get store by ID error:', error);
      throw error;
    }
  }

  async updateStore(id, updateData) {
    try {
      const store = await Store.findByPk(id);
      
      if (!store) {
        throw new Error('Store not found');
      }
      
      await store.update(updateData);
      
      return await this.getStoreById(id);
    } catch (error) {
      logger.error('Update store error:', error);
      throw error;
    }
  }

  async generateStoreCode() {
    const lastStore = await Store.findOne({
      order: [['store_code', 'DESC']]
    });
    
    let sequence = 1;
    if (lastStore && lastStore.store_code) {
      const match = lastStore.store_code.match(/STR-(\d+)/);
      if (match) {
        sequence = parseInt(match[1]) + 1;
      }
    }
    
    return `STR-${String(sequence).padStart(5, '0')}`;
  }
}

export default new StoreService();