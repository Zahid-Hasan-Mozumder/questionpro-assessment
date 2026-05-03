import apiClient from './apiClient';
import { AuthResponse, LoginDto, RegisterDto, UserProfile } from '@/types/auth';

export const authService = {
  login: async (dto: LoginDto): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/auth/login', dto);
    return response.data;
  },

  register: async (dto: RegisterDto): Promise<{ message: string }> => {
    const response = await apiClient.post('/auth/register', dto);
    return response.data;
  },

  logout: async (): Promise<{ message: string }> => {
    const response = await apiClient.post('/auth/logout');
    return response.data;
  },

  getMe: async (): Promise<UserProfile> => {
    const response = await apiClient.get<UserProfile>('/auth/me');
    return response.data;
  },

  changePassword: async (dto: { oldPassword: string; newPassword: string }): Promise<{ message: string }> => {
    const response = await apiClient.post('/auth/change-password', dto);
    return response.data;
  },
};
