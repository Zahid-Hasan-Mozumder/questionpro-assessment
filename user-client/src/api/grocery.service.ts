import apiClient from './apiClient';
import { GroceryItem, QueryGroceryParams, PaginatedResponse } from '@/types/grocery';

export const groceryService = {
  getAll: async (params?: QueryGroceryParams): Promise<PaginatedResponse<GroceryItem>> => {
    const response = await apiClient.get<PaginatedResponse<GroceryItem>>('/groceries', { params });
    return response.data;
  },
  getOne: async (id: string): Promise<GroceryItem> => {
    const response = await apiClient.get<GroceryItem>(`/groceries/${id}`);
    return response.data;
  },
};
