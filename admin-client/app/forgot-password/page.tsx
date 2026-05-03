'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShoppingCart, ArrowLeft, Send } from 'lucide-react';
import authService from '@/api/auth.service';
import toast from 'react-hot-toast';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try { setLoading(true); await authService.forgotPassword(email, 'admin'); setSubmitted(true); toast.success('Reset link sent to your email'); }
    catch (error: any) { toast.error(error.response?.data?.message || 'Failed to send reset link'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary via-primary-dark to-accent p-6 font-sans relative overflow-hidden">
      <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] bg-blue-400/10 rounded-full blur-[100px]" />
      <div className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] bg-blue-300/10 rounded-full blur-[100px]" />
      <div className="w-full max-w-[440px] relative z-10">
        <div className="flex flex-col items-center mb-10">
          <div className="w-14 h-14 bg-white/10 backdrop-blur-sm rounded-lg flex items-center justify-center text-white shadow-lg border border-white/20 mb-5"><ShoppingCart size={30} /></div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">FreshMart</h1>
          <p className="text-blue-200 font-medium mt-1 uppercase text-[10px] tracking-[0.25em]">Admin Portal</p>
        </div>

        <Card className="p-12 border-0 bg-white/95 backdrop-blur-xl shadow-2xl shadow-primary/20 rounded-lg overflow-hidden">
          {!submitted ? (
            <>
              <div className="mb-8"><h2 className="text-xl font-bold text-primary mb-2">Forgot Password?</h2><p className="text-sm text-neutral leading-relaxed font-medium">Enter your email and we'll send you a reset link.</p></div>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-[11px] font-bold uppercase text-neutral tracking-widest ml-1">Email Address</Label>
                  <Input id="email" type="email" className="h-12 bg-surface border-neutral-border focus:ring-2 focus:ring-primary/10 focus:border-primary rounded-md font-semibold" placeholder="name@company.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
                <Button type="submit" className="w-full h-10 bg-gradient-to-r from-primary to-accent text-white font-bold rounded-md shadow-lg shadow-primary/25 flex gap-2" disabled={loading}>
                  {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><Send size={18} /> Send Reset Link</>}
                </Button>
              </form>
            </>
          ) : (
            <div className="text-center py-4">
              <div className="w-16 h-16 bg-emerald-50 text-emerald-500 rounded-lg flex items-center justify-center mx-auto mb-6"><Send size={32} /></div>
              <h2 className="text-xl font-bold text-primary mb-3">Check your email</h2>
              <p className="text-sm text-neutral leading-relaxed font-medium mb-8">We've sent a password reset link to <br /><span className="text-primary font-bold">{email}</span></p>
              <Button variant="outline" className="w-full h-10 border-neutral-border text-primary font-bold rounded-md" onClick={() => setSubmitted(false)}>Use another email</Button>
            </div>
          )}
          <div className="mt-8 pt-8 border-t border-neutral-border text-center">
            <Link href="/login" className="inline-flex items-center gap-2 text-sm font-bold text-neutral hover:text-primary transition-colors group"><ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back to Login</Link>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
