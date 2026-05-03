import apiClient from './apiClient';
import { CreateGroceryDto, UpdateGroceryDto, QueryGroceryDto, GroceryItem, GroceryResponse } from '../types/grocery.types';

const groceryService = {
  getGroceries: async (params?: QueryGroceryDto): Promise<GroceryResponse> => {
    const response = await apiClient.get('/groceries', { params });
    return response.data.data;
  },

  getGroceryById: async (id: string): Promise<GroceryItem> => {
    const response = await apiClient.get(`/groceries/${id}`);
    return response.data.data;
  },

  createGrocery: async (data: CreateGroceryDto): Promise<GroceryItem> => {
    const response = await apiClient.post('/groceries', data);
    return response.data.data;
  },

  updateGrocery: async (id: string, data: UpdateGroceryDto): Promise<GroceryItem> => {
    const response = await apiClient.patch(`/groceries/${id}`, data);
    return response.data.data;
  },

  deleteGrocery: async (id: string): Promise<any> => {
    const response = await apiClient.delete(`/groceries/${id}`);
    return response.data.data;
  },
};

export default groceryService;
