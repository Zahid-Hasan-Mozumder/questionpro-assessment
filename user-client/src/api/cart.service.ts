import apiClient from './apiClient';
import { Cart, CartSummary, AddToCartDto, UpdateCartItemDto } from '@/types/cart';

export const cartService = {
  getCart: async (): Promise<Cart> => {
    const response = await apiClient.get<Cart>('/cart');
    return response.data;
  },
  getSummary: async (): Promise<CartSummary> => {
    const response = await apiClient.get<CartSummary>('/cart/summary');
    return response.data;
  },
  addItem: async (dto: AddToCartDto): Promise<any> => {
    const response = await apiClient.post('/cart/items', dto);
    return response.data;
  },
  updateItem: async (itemId: string, dto: UpdateCartItemDto): Promise<any> => {
    const response = await apiClient.patch(`/cart/items/${itemId}`, dto);
    return response.data;
  },
  removeItem: async (itemId: string): Promise<any> => {
    const response = await apiClient.delete(`/cart/items/${itemId}`);
    return response.data;
  },
  clearCart: async (): Promise<any> => {
    const response = await apiClient.delete('/cart');
    return response.data;
  },
};
