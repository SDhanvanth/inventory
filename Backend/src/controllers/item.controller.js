import itemService from '../services/item.service.js';
import { UserActivityLog } from '../models/index.js';

export const createItem = async (req, res, next) => {
  try {
    const itemData = {
      ...req.body,
      created_by: req.user.user_id
    };
    const item = await itemService.createItem(itemData);
    
    await UserActivityLog.create({
      user_id: req.user.user_id,
      activity_type: 'CREATE_ITEM',
      activity_description: `Created item: ${item.item_name}`,
      ip_address: req.ip,
      user_agent: req.get('user-agent')
    });

    res.status(201).json({
      message: 'Item created successfully',
      item
    });
  } catch (error) {
    next(error);
  }
};

export const getItems = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, category_id, search, is_active } = req.query;
    const items = await itemService.getItems({
      page: parseInt(page),
      limit: parseInt(limit),
      category_id,
      search,
      is_active
    });
    res.json(items);
  } catch (error) {
    next(error);
  }
};

export const getItemById = async (req, res, next) => {
  try {
    const item = await itemService.getItemById(req.params.id);
    res.json(item);
  } catch (error) {
    next(error);
  }
};

export const updateItem = async (req, res, next) => {
  try {
    const item = await itemService.updateItem(req.params.id, req.body);
    
    await UserActivityLog.create({
      user_id: req.user.user_id,
      activity_type: 'UPDATE_ITEM',
      activity_description: `Updated item: ${item.item_name}`,
      ip_address: req.ip,
      user_agent: req.get('user-agent')
    });

    res.json({
      message: 'Item updated successfully',
      item
    });
  } catch (error) {
    next(error);
  }
};

export const deleteItem = async (req, res, next) => {
  try {
    await itemService.deleteItem(req.params.id);
    
    await UserActivityLog.create({
      user_id: req.user.user_id,
      activity_type: 'DELETE_ITEM',
      activity_description: `Deleted item ${req.params.id}`,
      ip_address: req.ip,
      user_agent: req.get('user-agent')
    });

    res.json({ message: 'Item deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const getCategories = async (req, res, next) => {
  try {
    const categories = await itemService.getCategories();
    res.json(categories);
  } catch (error) {
    next(error);
  }
};

export default {
  createItem,
  getItems,
  getItemById,
  updateItem,
  deleteItem,
  getCategories
};