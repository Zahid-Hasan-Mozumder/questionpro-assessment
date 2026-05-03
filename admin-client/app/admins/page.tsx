'use client';

import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { UserPlus, Mail, Shield, Clock, Filter, Download, MoreVertical, ChevronRight, Info, ChevronLeft, ChevronRight as ChevronRightIcon, ShieldCheck, History, CheckCircle2, Search } from 'lucide-react';
import authService from '@/api/auth.service';
import userService from '@/api/user.service';
import { User, UserResponse } from '@/types/user.types';
import toast from 'react-hot-toast';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

const AdminManagementPage = () => {
  const [email, setEmail] = useState('');
  const [inviting, setInviting] = useState(false);
  const [admins, setAdmins] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [meta, setMeta] = useState<UserResponse['meta']>({ page: 1, limit: 10, total: 0, totalPages: 1 });

  const fetchAdmins = async (page = 1) => {
    try { setLoading(true); const response = await userService.getAdmins({ search: search || undefined, page, limit: 10 }); setAdmins(response.items || []); setMeta(response.meta || { page: 1, limit: 10, total: 0, totalPages: 1 }); }
    catch (error) { console.error('Failed to fetch admins:', error); toast.error('Failed to load admins'); }
    finally { setLoading(false); }
  };

  useEffect(() => { const timer = setTimeout(() => { fetchAdmins(1); }, 500); return () => clearTimeout(timer); }, [search]);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    try { setInviting(true); await authService.inviteAdmin({ email }); toast.success(`Invitation sent to ${email}`); setEmail(''); fetchAdmins(meta.page); }
    catch (error: any) { toast.error(error.response?.data?.message || 'Failed to send invitation'); }
    finally { setInviting(false); }
  };

  return (
    <AdminLayout>
      <div className="mb-10">
        <h1 className="text-2xl font-bold text-primary">Admin Management</h1>
        <p className="text-neutral font-medium mt-1">Invite and manage administrative accounts.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 mb-12 items-start">
        <Card className="xl:col-span-5 p-8 bg-white border border-neutral-border shadow-blue-sm rounded-2xl">
          <div className="flex items-center gap-4 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-accent text-white flex items-center justify-center shadow-lg"><UserPlus size={20} /></div>
            <div><h3 className="text-lg font-bold text-primary">Invite New Admin</h3><p className="text-xs font-medium text-neutral">Expand your management team securely.</p></div>
          </div>
          <form onSubmit={handleInvite} className="mt-8 space-y-6">
            <div className="space-y-2">
              <Label htmlFor="admin-email" className="text-[10px] font-bold uppercase tracking-widest text-neutral">Admin Email</Label>
              <div className="relative group">
                <Input id="admin-email" type="email" className="h-12 px-5 bg-surface border-neutral-border focus:border-primary focus:ring-2 focus:ring-primary/10 rounded-xl font-semibold pr-12" placeholder="name@company.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral/40 group-focus-within:text-primary transition-colors"><span className="font-bold text-lg">@</span></div>
              </div>
            </div>
            <div className="bg-blue-50/70 border border-blue-100 p-5 rounded-xl flex gap-3">
              <div className="text-blue-500 shrink-0"><Info size={18} /></div>
              <p className="text-xs font-semibold text-blue-700/80 leading-relaxed">An invitation link will be sent to this email address.</p>
            </div>
            <Button type="submit" disabled={inviting} className="w-full h-13 bg-gradient-to-r from-primary to-accent text-white font-bold rounded-xl shadow-lg shadow-primary/20 flex gap-2 group">
              {inviting ? 'Sending...' : <><span>Send Invitation</span><ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" /></>}
            </Button>
          </form>
        </Card>

        <div className="xl:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="md:col-span-2 p-8 bg-white border border-neutral-border shadow-blue-sm rounded-2xl">
            <div className="flex flex-col items-center justify-center text-center py-4">
              <p className="text-[10px] font-bold text-neutral uppercase tracking-[0.2em] mb-2">Current Admins</p>
              <span className="text-6xl font-extrabold text-primary tracking-tighter">{meta.total}</span>
            </div>
          </Card>
          <Card className="p-6 bg-white border border-neutral-border shadow-blue-sm rounded-2xl hover:border-blue-200 transition-colors group cursor-pointer">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-500 text-white flex items-center justify-center mb-5 shadow-lg group-hover:scale-105 transition-transform"><ShieldCheck size={20} /></div>
            <h4 className="font-bold text-primary mb-1">Security Audit</h4>
            <p className="text-[11px] font-medium text-neutral leading-relaxed">System integrity verified. Last check: Today.</p>
          </Card>
          <Card className="p-6 bg-white border border-neutral-border shadow-blue-sm rounded-2xl hover:border-blue-200 transition-colors group cursor-pointer">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-500 text-white flex items-center justify-center mb-5 shadow-lg group-hover:scale-105 transition-transform"><History size={20} /></div>
            <h4 className="font-bold text-primary mb-1">Recent Activity</h4>
            <p className="text-[11px] font-medium text-neutral leading-relaxed">Admin portal logs are active and monitored.</p>
          </Card>
        </div>
      </div>

      <Card className="bg-white border border-neutral-border shadow-blue-md rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-neutral-border flex flex-col md:flex-row items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-primary">Active Administrators</h2>
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral" size={16} />
              <Input className="pl-10 h-11 bg-surface border-neutral-border focus:border-primary rounded-xl font-semibold" placeholder="Search admins..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="h-11 px-5 border-neutral-border text-primary font-semibold flex gap-2 rounded-xl"><Filter size={16} /> Filter</Button>
              <Button variant="outline" className="h-11 px-5 border-neutral-border text-primary font-semibold flex gap-2 rounded-xl"><Download size={16} /> Export</Button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead><tr className="bg-surface border-b border-neutral-border">
              <th className="py-4 px-6 text-[11px] font-bold text-neutral uppercase tracking-widest">Administrator</th>
              <th className="py-4 px-6 text-[11px] font-bold text-neutral uppercase tracking-widest text-center">Role</th>
              <th className="py-4 px-6 text-[11px] font-bold text-neutral uppercase tracking-widest text-center">Status</th>
              <th className="py-4 px-6 text-right"></th>
            </tr></thead>
            <tbody className="divide-y divide-neutral-border">
              {loading ? [1,2,3].map(i => <tr key={i}><td colSpan={4} className="py-6 px-6"><div className="h-12 w-full shimmer rounded-xl" /></td></tr>) :
              admins.length === 0 ? <tr><td colSpan={4} className="py-24 text-center"><p className="text-lg font-bold text-neutral italic">No administrators found.</p></td></tr> :
              admins.map((admin, i) => (
                <tr key={admin.id} className="hover:bg-surface/50 transition-colors group cursor-pointer">
                  <td className="py-5 px-6">
                    <div className="flex items-center gap-4">
                      <div className={cn("w-11 h-11 rounded-xl flex items-center justify-center font-bold text-xs shadow-sm uppercase",
                        i % 3 === 0 ? "bg-blue-50 text-blue-600" : i % 3 === 1 ? "bg-violet-50 text-violet-600" : "bg-sky-50 text-sky-600"
                      )}>{(admin.firstName?.[0] || admin.email[0])}{(admin.lastName?.[0] || '')}</div>
                      <div><p className="text-sm font-bold text-primary">{admin.firstName || 'Pending'} {admin.lastName || 'Account'}</p><p className="text-[11px] font-medium text-neutral mt-0.5">{admin.email}</p></div>
                    </div>
                  </td>
                  <td className="py-5 px-6 text-center"><span className="inline-flex items-center px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest border bg-blue-50 text-blue-600 border-blue-100">Admin</span></td>
                  <td className="py-5 px-6 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <div className={cn("w-2 h-2 rounded-full", admin.isActive ? "bg-emerald-500" : "bg-amber-500")} />
                      <span className={cn("text-[10px] font-bold uppercase tracking-widest", admin.isActive ? "text-emerald-600" : "text-amber-600")}>{admin.isActive ? 'Active' : 'Pending'}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-5 bg-surface border-t border-neutral-border flex items-center justify-between px-6">
          <p className="text-[10px] font-bold text-neutral uppercase tracking-widest">Showing {admins.length} of {meta.total}</p>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="icon" className="h-9 w-9 border-neutral-border rounded-xl" disabled={meta.page <= 1 || loading} onClick={() => fetchAdmins(meta.page - 1)}><ChevronLeft size={18} /></Button>
            <span className="text-xs font-bold text-primary px-3">Page {meta.page} of {meta.totalPages}</span>
            <Button variant="outline" size="icon" className="h-9 w-9 border-neutral-border rounded-xl" disabled={meta.page >= meta.totalPages || loading} onClick={() => fetchAdmins(meta.page + 1)}><ChevronRightIcon size={18} /></Button>
          </div>
        </div>
      </Card>
    </AdminLayout>
  );
};

export default AdminManagementPage;
