'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import authService from '../api/auth.service';
import { Admin, UserProfile } from '../types/auth.types';
import toast from 'react-hot-toast';

interface AuthContextType {
  admin: Admin | null;
  loading: boolean;
  login: (data: any) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  const refreshProfile = useCallback(async () => {
    const publicPaths = ['/login', '/forgot-password', '/reset-password', '/join'];
    const isPublicPath = publicPaths.some(path => pathname?.startsWith(path));

    // CRITICAL: If we are on a public path, skip the backend auth check entirely
    // to avoid unnecessary /auth/me or /auth/refresh calls.
    if (isPublicPath) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const data = await authService.getMe();
      if (data && data.role === 'admin') {
        setAdmin(data);
      } else {
        setAdmin(null);
        router.push('/login');
      }
    } catch (error) {
      setAdmin(null);
      router.push('/login');
    } finally {
      setLoading(false);
    }
  }, [pathname, router]);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const login = async (data: any) => {
    try {
      setLoading(true);
      const result = await authService.login(data);
      if (result.admin) {
        setAdmin(result.admin);
        toast.success('Login successful');
        router.push('/dashboard');
      } else {
        toast.error('Only admins can access this portal');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Login failed');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
      setAdmin(null);
      toast.success('Logged out');
      router.push('/login');
    } catch (error) {
      toast.error('Logout failed');
    }
  };

  return (
    <AuthContext.Provider value={{ admin, loading, login, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
