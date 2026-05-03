import apiClient from './apiClient';
import { LoginDto, InviteAdminDto, ResetPasswordDto, ChangePasswordDto, JoinAdminDto } from '../types/auth.types';

const authService = {
  login: async (data: LoginDto) => {
    const response = await apiClient.post('/auth/login', data);
    return response.data.data;
  },

  logout: async () => {
    const response = await apiClient.post('/auth/logout');
    return response.data;
  },

  getMe: async () => {
    const response = await apiClient.get('/auth/me');
    return response.data.data;
  },

  inviteAdmin: async (data: InviteAdminDto) => {
    const response = await apiClient.post('/auth/invite', data);
    return response.data;
  },

  joinAsAdmin: async (data: JoinAdminDto) => {
    const response = await apiClient.post('/auth/join', data);
    return response.data;
  },

  revokeAccount: async (id: string, role: string) => {
    const response = await apiClient.post('/auth/revoke', { id, role });
    return response.data;
  },

  forgotPassword: async (email: string, role: string) => {
    const response = await apiClient.post('/auth/forgot-password', { email, role });
    return response.data;
  },

  resetPassword: async (data: ResetPasswordDto) => {
    const response = await apiClient.post('/auth/reset-password', data);
    return response.data;
  },

  changePassword: async (data: ChangePasswordDto) => {
    const response = await apiClient.post('/auth/change-password', data);
    return response.data;
  },
};

export default authService;
