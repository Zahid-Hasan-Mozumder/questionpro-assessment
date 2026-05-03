'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { ShoppingCart, Lock, ShieldCheck, ArrowRight, Eye, EyeOff } from 'lucide-react';
import authService from '@/api/auth.service';
import toast from 'react-hot-toast';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const ResetPasswordContent = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => { if (!token) { toast.error('Invalid or missing reset token'); router.push('/login'); } }, [token, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) { return toast.error('Passwords do not match'); }
    if (newPassword.length < 8) { return toast.error('Password must be at least 8 characters'); }
    try { setLoading(true); await authService.resetPassword({ token: token || '', password: newPassword, role: 'admin' }); setSuccess(true); toast.success('Password reset successfully'); }
    catch (error: any) { toast.error(error.response?.data?.message || 'Failed to reset password'); }
    finally { setLoading(false); }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary via-primary-dark to-accent p-6 font-sans relative overflow-hidden">
        <div className="w-full max-w-[440px] text-center relative z-10">
          <Card className="p-12 border-0 bg-white/95 backdrop-blur-xl shadow-2xl shadow-primary/20 rounded-lg">
            <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-lg flex items-center justify-center mx-auto mb-8"><ShieldCheck size={40} /></div>
            <h2 className="text-2xl font-bold text-primary mb-4">Password Updated</h2>
            <p className="text-sm text-neutral font-medium leading-relaxed mb-10">Your password has been successfully reset.</p>
            <Button className="w-full h-10 bg-gradient-to-r from-primary to-accent text-white font-bold rounded-md shadow-lg shadow-primary/25 flex gap-2" onClick={() => router.push('/login')}>Sign In Now <ArrowRight size={18} /></Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary via-primary-dark to-accent p-6 font-sans relative overflow-hidden">
      <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] bg-blue-400/10 rounded-full blur-[100px]" />
      <div className="w-full max-w-[440px] relative z-10">
        <div className="flex flex-col items-center mb-10">
          <div className="w-14 h-14 bg-white/10 backdrop-blur-sm rounded-lg flex items-center justify-center text-white shadow-lg border border-white/20 mb-5"><ShoppingCart size={30} /></div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">FreshMart</h1>
          <p className="text-blue-200 font-medium mt-1 uppercase text-[10px] tracking-[0.25em]">Admin Portal</p>
        </div>

        <Card className="p-12 border-0 bg-white/95 backdrop-blur-xl shadow-2xl shadow-primary/20 rounded-lg overflow-hidden">
          <div className="mb-8"><h2 className="text-xl font-bold text-primary mb-2">Set New Password</h2><p className="text-sm text-neutral font-medium leading-relaxed">Choose a strong password to protect your account.</p></div>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="newPassword" className="text-[11px] font-bold uppercase text-neutral tracking-widest ml-1">New Password</Label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral/40" size={18} />
                <Input id="newPassword" type={showPassword ? "text" : "password"} className="pl-11 pr-11 h-12 bg-surface border-neutral-border focus:ring-2 focus:ring-primary/10 focus:border-primary rounded-md font-semibold" placeholder="At least 8 characters" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
                <button type="button" className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral/40 hover:text-primary transition-colors" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-[11px] font-bold uppercase text-neutral tracking-widest ml-1">Confirm Password</Label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral/40" size={18} />
                <Input id="confirmPassword" type={showPassword ? "text" : "password"} className="pl-11 h-12 bg-surface border-neutral-border focus:ring-2 focus:ring-primary/10 focus:border-primary rounded-md font-semibold" placeholder="Repeat new password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
              </div>
            </div>
            <Button type="submit" className="w-full h-10 bg-gradient-to-r from-primary to-accent text-white font-bold rounded-md shadow-lg shadow-primary/25 flex gap-2" disabled={loading}>
              {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><ShieldCheck size={18} /> Reset Password</>}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
};

const ResetPasswordPage = () => {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-primary flex items-center justify-center p-6 text-white font-bold">
        Loading Reset...
      </div>
    }>
      <ResetPasswordContent />
    </Suspense>
  );
};

export default ResetPasswordPage;
