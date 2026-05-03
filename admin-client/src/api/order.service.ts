import apiClient from './apiClient';

const orderService = {
  getAllOrders: async () => {
    const response = await apiClient.get('/orders/admin/all');
    return response.data.data;
  },

  getOrderById: async (id: string) => {
    const response = await apiClient.get(`/orders/${id}`);
    return response.data.data;
  },
};

export default orderService;
