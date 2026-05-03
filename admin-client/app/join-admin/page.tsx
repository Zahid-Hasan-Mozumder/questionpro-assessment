'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ShoppingCart, UserPlus, Lock, User, ShieldCheck } from 'lucide-react';
import authService from '@/api/auth.service';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';

const JoinAdminContent = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { refreshProfile } = useAuth();
  const token = searchParams.get('token');

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) {
      toast.error('Invalid or missing invitation token.');
      router.push('/login');
    }
  }, [token, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (!token) return;

    try {
      setLoading(true);
      await authService.joinAsAdmin({
        token,
        firstName: formData.firstName,
        lastName: formData.lastName,
        password: formData.password,
      });

      toast.success('Welcome to the team! Your account is ready.');
      await refreshProfile();
      router.push('/dashboard');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to join. The token might be expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary via-primary-dark to-accent flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-400/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-300/10 rounded-full blur-[120px]" />

      <Card className="w-full max-w-md border-0 shadow-blue-xl bg-white/95 backdrop-blur-xl p-8 rounded-2xl flex flex-col gap-8 relative z-10">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-2xl flex items-center justify-center text-white shadow-lg border border-white/10">
            <ShieldCheck size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-primary tracking-tight">Complete Setup</h1>
            <p className="text-neutral font-medium mt-1">Finalize your administrator profile</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="firstName" className="text-sm font-bold text-primary ml-1">First Name</Label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral/40" size={18} />
                <Input
                  id="firstName"
                  required
                  placeholder="John"
                  className="pl-11 h-12 bg-surface border-neutral-border rounded-xl focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="lastName" className="text-sm font-bold text-primary ml-1">Last Name</Label>
              <Input
                id="lastName"
                required
                placeholder="Doe"
                className="h-12 bg-surface border-neutral-border rounded-xl focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="password" className="text-sm font-bold text-primary ml-1">Set Password</Label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral/40" size={18} />
              <Input
                id="password"
                type="password"
                required
                placeholder="••••••••"
                className="pl-11 h-12 bg-surface border-neutral-border rounded-xl focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="confirmPassword" className="text-sm font-bold text-primary ml-1">Confirm Password</Label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral/40" size={18} />
              <Input
                id="confirmPassword"
                type="password"
                required
                placeholder="••••••••"
                className="pl-11 h-12 bg-surface border-neutral-border rounded-xl focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              />
            </div>
          </div>

          <Button
            type="submit"
            className="w-full h-14 bg-gradient-to-r from-primary to-accent text-white font-bold rounded-2xl transition-all duration-300 shadow-lg shadow-primary/25 flex items-center justify-center gap-2 group"
            disabled={loading}
          >
            {loading ? (
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <span>Activate Account</span>
                <UserPlus size={20} className="group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </Button>
        </form>

        <div className="text-center">
          <p className="text-sm text-neutral font-medium">
            Already have an account?{' '}
            <button onClick={() => router.push('/login')} className="text-primary font-bold hover:underline">Log in</button>
          </p>
        </div>
      </Card>

      {/* Brand Label */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2 opacity-50">
        <ShoppingCart size={16} className="text-white" />
        <span className="text-white text-xs font-bold tracking-widest uppercase">FreshMart Portal</span>
      </div>
    </div>
  );
};

const JoinAdminPage = () => {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-primary flex items-center justify-center p-6 text-white font-bold">
        Loading Setup...
      </div>
    }>
      <JoinAdminContent />
    </Suspense>
  );
};

export default JoinAdminPage;
