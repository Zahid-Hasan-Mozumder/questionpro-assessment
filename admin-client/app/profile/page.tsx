'use client';

import React, { useState } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { useAuth } from '@/context/AuthContext';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { User, Mail, Shield, Lock, Key, RefreshCcw } from 'lucide-react';
import authService from '@/api/auth.service';
import toast from 'react-hot-toast';

const ProfilePage = () => {
  const { admin, refreshProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.newPassword !== formData.confirmPassword) { return toast.error('New passwords do not match'); }
    try {
      setLoading(true);
      await authService.changePassword({ oldPassword: formData.oldPassword, newPassword: formData.newPassword });
      toast.success('Password changed successfully');
      setFormData({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error: any) { toast.error(error.response?.data?.message || 'Failed to change password'); }
    finally { setLoading(false); }
  };

  const fullName = admin?.firstName && admin?.lastName ? `${admin.firstName} ${admin.lastName}` : admin?.name || 'Super Admin';
  const initials = admin?.firstName && admin?.lastName ? `${admin.firstName[0]}${admin.lastName[0]}` : admin?.email?.substring(0, 2).toUpperCase() || 'SA';

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-primary">Admin Profile</h1>
        <p className="text-neutral font-medium mt-1">Manage your account information and security settings.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <Card className="p-8 border border-neutral-border bg-white shadow-blue-sm rounded-2xl overflow-hidden text-center">
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 text-primary flex items-center justify-center text-3xl font-bold mx-auto mb-6 border border-neutral-border">{initials}</div>
            <h2 className="text-xl font-bold text-primary mb-1">{fullName}</h2>
            <p className="text-neutral font-medium uppercase tracking-widest text-[10px] mb-6">Administrator</p>
            
            <div className="space-y-4 pt-6 border-t border-neutral-border text-left">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center text-primary shrink-0"><Mail size={16} /></div>
                <div className="overflow-hidden"><p className="text-[10px] font-bold text-neutral uppercase tracking-wider">Email</p><p className="text-sm font-bold text-primary truncate">{admin?.email}</p></div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center text-primary shrink-0"><Shield size={16} /></div>
                <div><p className="text-[10px] font-bold text-neutral uppercase tracking-wider">Role</p><p className="text-sm font-bold text-primary">Admin Portal Manager</p></div>
              </div>
            </div>

            <Button variant="outline" className="w-full mt-8 border-neutral-border text-primary font-bold rounded-xl flex gap-2 hover:bg-surface" onClick={() => refreshProfile()}>
              <RefreshCcw size={16} /> Refresh Data
            </Button>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card className="p-8 border border-neutral-border bg-white shadow-blue-sm rounded-2xl overflow-hidden">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-accent text-white flex items-center justify-center shadow-lg"><Lock size={20} /></div>
              <div><h3 className="text-lg font-bold text-primary">Security Settings</h3><p className="text-xs text-neutral font-medium">Update your password to keep your account secure.</p></div>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-6 max-w-xl">
              <div className="space-y-2">
                <Label htmlFor="oldPassword" className="text-[11px] font-bold uppercase text-neutral tracking-widest ml-1">Current Password</Label>
                <div className="relative">
                  <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral/40" size={18} />
                  <Input id="oldPassword" type="password" required className="pl-11 h-12 bg-surface border-neutral-border focus:ring-2 focus:ring-primary/10 focus:border-primary rounded-xl font-semibold" placeholder="Enter current password" value={formData.oldPassword} onChange={(e) => setFormData({...formData, oldPassword: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="newPassword" className="text-[11px] font-bold uppercase text-neutral tracking-widest ml-1">New Password</Label>
                  <Input id="newPassword" type="password" required className="h-12 bg-surface border-neutral-border focus:ring-2 focus:ring-primary/10 focus:border-primary rounded-xl font-semibold" placeholder="Min. 8 characters" value={formData.newPassword} onChange={(e) => setFormData({...formData, newPassword: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-[11px] font-bold uppercase text-neutral tracking-widest ml-1">Confirm Password</Label>
                  <Input id="confirmPassword" type="password" required className="h-12 bg-surface border-neutral-border focus:ring-2 focus:ring-primary/10 focus:border-primary rounded-xl font-semibold" placeholder="Repeat new password" value={formData.confirmPassword} onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})} />
                </div>
              </div>
              <div className="pt-4">
                <Button type="submit" className="h-12 px-10 bg-gradient-to-r from-primary to-accent text-white font-bold rounded-xl shadow-lg shadow-primary/20 flex gap-2" disabled={loading}>
                  {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><Lock size={18} /> Update Password</>}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
};

export default ProfilePage;
