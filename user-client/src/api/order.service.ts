import apiClient from './apiClient';
import { Order } from '@/types/order';

export const orderService = {
  createOrder: async (): Promise<Order> => {
    const response = await apiClient.post<Order>('/orders');
    return response.data;
  },
  getMyOrders: async (): Promise<Order[]> => {
    const response = await apiClient.get<Order[]>('/orders');
    return response.data;
  },
  getOrderDetails: async (id: string): Promise<Order> => {
    const response = await apiClient.get<Order>(`/orders/${id}`);
    return response.data;
  },
};
