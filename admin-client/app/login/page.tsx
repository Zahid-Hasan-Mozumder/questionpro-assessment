'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { ShoppingCart, LogIn, Lock, Mail, Eye, EyeOff } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const LoginPage = () => {
  const { login, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await login({ email, password, role: 'admin' });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary via-primary-dark to-accent p-6 font-sans relative overflow-hidden">
      {/* Decorative orbs */}
      <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] bg-blue-400/10 rounded-full blur-[100px]" />
      <div className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] bg-blue-300/10 rounded-full blur-[100px]" />

      <div className="w-full max-w-[440px] animate-in fade-in slide-in-from-bottom-4 duration-500 relative z-10">
        <div className="flex flex-col items-center mb-10">
          <div className="w-14 h-14 bg-white/10 backdrop-blur-sm rounded-lg flex items-center justify-center text-white shadow-lg border border-white/20 mb-5">
            <ShoppingCart size={30} />
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">FreshMart</h1>
          <p className="text-blue-200 font-medium mt-1 uppercase text-[10px] tracking-[0.25em]">Admin Portal</p>
        </div>

        <Card className="p-12 border-0 bg-white/95 backdrop-blur-xl shadow-2xl shadow-primary/20 rounded-sm overflow-hidden">
          <div className="mb-8">
            <h2 className="text-xl font-bold text-primary mb-2">Welcome Back</h2>
            <p className="text-sm text-neutral font-medium">Log in to manage your retail operations.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-[11px] font-bold uppercase text-neutral tracking-widest ml-1">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral/50" size={18} />
                <Input
                  id="email"
                  type="email"
                  className="pl-11 h-12 bg-surface border-neutral-border focus:ring-2 focus:ring-primary/10 focus:border-primary rounded-md font-semibold"
                  placeholder="admin@FreshMart.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <Label htmlFor="password" className="text-[11px] font-bold uppercase text-neutral tracking-widest">Password</Label>
                <Link
                  href="/forgot-password"
                  className="text-[11px] font-bold uppercase text-primary-light hover:text-primary transition-colors tracking-wider"
                >
                  Forgot?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral/50" size={18} />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  className="pl-11 pr-11 h-12 bg-surface border-neutral-border focus:ring-2 focus:ring-primary/10 focus:border-primary rounded-md font-semibold"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral/50 hover:text-primary transition-colors"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full h-10 bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-white font-bold rounded-md shadow-lg shadow-primary/25 transition-all active:scale-[0.98] flex gap-2"
              disabled={loading}
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <LogIn size={18} />
                  Sign In
                </>
              )}
            </Button>
          </form>

          <div className="mt-8 pt-6 border-t border-neutral-border">
            <p className="text-xs text-center text-neutral font-medium">
              Protected by ZHM.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default LoginPage;
