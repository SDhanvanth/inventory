import storeService from '../services/store.service.js';

export const createStore = async (req, res, next) => {
  try {
    const storeData = {
      ...req.body,
      created_by: req.user.user_id
    };
    const store = await storeService.createStore(storeData);
    res.status(201).json({
      message: 'Store created successfully',
      store
    });
  } catch (error) {
    next(error);
  }
};

export const getStores = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const stores = await storeService.getStores({
      page: parseInt(page),
      limit: parseInt(limit),
      search
    });
    res.json(stores);
  } catch (error) {
    next(error);
  }
};

export const getStoreById = async (req, res, next) => {
  try {
    const store = await storeService.getStoreById(req.params.id);
    res.json(store);
  } catch (error) {
    next(error);
  }
};

export const updateStore = async (req, res, next) => {
  try {
    const store = await storeService.updateStore(req.params.id, req.body);
    res.json({
      message: 'Store updated successfully',
      store
    });
  } catch (error) {
    next(error);
  }
};

export default {
  createStore,
  getStores,
  getStoreById,
  updateStore
};