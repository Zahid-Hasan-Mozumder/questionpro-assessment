import apiClient from './apiClient';
import { User, QueryUserDto, UserResponse } from '../types/user.types';

const userService = {
  getUsers: async (params?: QueryUserDto): Promise<UserResponse> => {
    const response = await apiClient.get('/users', { params });
    return response.data.data;
  },

  getAdmins: async (params?: QueryUserDto): Promise<UserResponse> => {
    const response = await apiClient.get('/users/admins', { params });
    return response.data.data;
  },

  getUserById: async (id: string): Promise<User> => {
    const response = await apiClient.get(`/users/${id}`);
    return response.data.data;
  },

  toggleUserStatus: async (id: string): Promise<User> => {
    const response = await apiClient.patch(`/users/${id}/toggle-status`);
    return response.data.data;
  },

  revokeUserTokens: async (id: string): Promise<User> => {
    const response = await apiClient.patch(`/users/${id}/revoke`);
    return response.data.data;
  },
};

export default userService;
