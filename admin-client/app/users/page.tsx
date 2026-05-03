'use client';

import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, UserX, UserCheck, ShieldAlert, MoreVertical, Mail, Calendar, Filter, ChevronLeft, ChevronRight, Users } from 'lucide-react';
import userService from '@/api/user.service';
import { User, UserResponse } from '@/types/user.types';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

const UserManagementPage = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [meta, setMeta] = useState<UserResponse['meta']>({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchUsers = async (page = 1) => {
    try { setLoading(true); const data = await userService.getUsers({ search: search || undefined, page, limit: 10 }); setUsers(data.items || []); setMeta(data.meta || { page: 1, limit: 10, total: 0, totalPages: 1 }); }
    catch (error) { console.error('Fetch users error:', error); toast.error('Failed to fetch users'); setUsers([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { const timer = setTimeout(() => { fetchUsers(1); }, 500); return () => clearTimeout(timer); }, [search]);

  const handleToggleStatus = async (id: string) => {
    try { await userService.toggleUserStatus(id); toast.success('User status updated'); fetchUsers(meta.page); }
    catch (error) { toast.error('Failed to update status'); }
  };

  const handleRevokeTokens = async (id: string) => {
    if (!window.confirm('Are you sure you want to revoke all tokens for this user?')) return;
    try { await userService.revokeUserTokens(id); toast.success('Tokens revoked successfully'); fetchUsers(meta.page); }
    catch (error) { toast.error('Failed to revoke tokens'); }
  };

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-primary">User Management</h1>
          <p className="text-neutral font-medium mt-1">Monitor and manage access for your application users.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="h-11 border-neutral-border text-primary font-semibold flex gap-2 rounded-xl"><Filter size={18} /> Filter</Button>
          <Button className="h-11 px-6 bg-gradient-to-r from-primary to-accent text-white font-bold rounded-xl shadow-lg shadow-primary/20">Invite User</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <Card className="p-5 border border-neutral-border bg-white shadow-blue-sm flex items-center gap-5 rounded-2xl">
          <div className="p-3.5 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg"><Users size={22} /></div>
          <div><p className="text-[10px] font-bold text-neutral uppercase tracking-wider">Total Users</p><p className="text-2xl font-extrabold text-primary">{meta.total}</p></div>
        </Card>
        <Card className="p-5 border border-neutral-border bg-white shadow-blue-sm flex items-center gap-5 rounded-2xl">
          <div className="p-3.5 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-500 text-white shadow-lg"><UserCheck size={22} /></div>
          <div><p className="text-[10px] font-bold text-neutral uppercase tracking-wider">Active Accounts</p><p className="text-2xl font-extrabold text-primary">{users.filter(u => u.isActive).length}</p></div>
        </Card>
        <Card className="p-5 border border-neutral-border bg-white shadow-blue-sm flex items-center gap-5 rounded-2xl">
          <div className="p-3.5 rounded-xl bg-gradient-to-br from-amber-400 to-amber-500 text-white shadow-lg"><ShieldAlert size={22} /></div>
          <div><p className="text-[10px] font-bold text-neutral uppercase tracking-wider">Revoked Access</p><p className="text-2xl font-extrabold text-primary">{users.filter(u => u.isRevoked).length}</p></div>
        </Card>
      </div>

      <Card className="border border-neutral-border shadow-blue-sm overflow-hidden rounded-2xl bg-white">
        <div className="p-5 border-b border-neutral-border flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral" size={16} />
            <Input className="pl-10 h-11 bg-surface border-neutral-border focus:ring-2 focus:ring-primary/10 focus:border-primary rounded-xl" placeholder="Search by name or email..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="flex items-center gap-3 w-full md:w-auto text-neutral">
            <span className="text-xs font-bold uppercase tracking-wider mr-2">Total: {meta.total}</span>
            <Button variant="outline" size="icon" className="h-11 w-11 border-neutral-border rounded-xl"><MoreVertical size={16} /></Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead><tr className="bg-surface text-[11px] font-bold text-neutral uppercase tracking-wider">
              <th className="py-4 px-6">User Details</th><th className="py-4 px-6">Status</th><th className="py-4 px-6">Joined Date</th><th className="py-4 px-6 text-right">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-neutral-border">
              {loading ? [1,2,3,4,5].map(i => <tr key={i}><td colSpan={4} className="py-6 px-6"><div className="h-12 w-full shimmer rounded-lg" /></td></tr>) :
              users.length === 0 ? <tr><td colSpan={4} className="py-24 text-center"><Users className="mx-auto h-16 w-16 text-neutral/20 mb-6" /><p className="text-xl font-bold text-primary">No users found</p><p className="text-neutral font-medium mt-2">Manage your application users from here.</p></td></tr> :
              users.map((user) => (
                <tr key={user.id} className="hover:bg-surface/50 transition-colors group">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-4">
                      <div className="w-11 h-11 bg-gradient-to-br from-primary/10 to-accent/10 text-primary rounded-xl border border-neutral-border flex items-center justify-center font-bold text-sm shrink-0">{(user.firstName?.[0] || user.email[0]).toUpperCase()}</div>
                      <div className="flex flex-col overflow-hidden">
                        <span className="font-bold text-primary text-sm group-hover:text-accent transition-colors truncate">{user.firstName ? `${user.firstName} ${user.lastName || ''}` : 'No Name'}</span>
                        <span className="text-[11px] text-neutral font-medium flex items-center gap-1 truncate"><Mail size={10} />{user.email}</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex flex-col gap-1.5">
                      <span className={cn("inline-flex items-center w-fit px-3 py-1 rounded-full text-[10px] font-bold uppercase border", user.isActive ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-neutral-light text-neutral border-neutral-border")}>{user.isActive ? 'Active' : 'Deactivated'}</span>
                      {user.isRevoked && <span className="inline-flex items-center w-fit px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-amber-50 text-amber-600 border border-amber-100">Revoked</span>}
                    </div>
                  </td>
                  <td className="py-4 px-6"><div className="text-sm text-primary font-medium flex items-center gap-2"><Calendar size={14} className="text-neutral/60" />{new Date(user.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</div></td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="outline" size="sm" className={cn("h-8 rounded-xl text-[11px] font-bold uppercase border-neutral-border px-3", user.isActive ? "text-neutral hover:text-rose-500" : "text-emerald-600 hover:bg-emerald-50")} onClick={() => handleToggleStatus(user.id)}>
                        {user.isActive ? <UserX size={14} /> : <UserCheck size={14} />}<span className="ml-1.5">{user.isActive ? 'Deactivate' : 'Activate'}</span>
                      </Button>
                      <Button variant="outline" size="sm" className="h-8 rounded-xl text-[11px] font-bold uppercase border-neutral-border text-amber-600 hover:bg-amber-50 px-3" onClick={() => handleRevokeTokens(user.id)}>
                        <ShieldAlert size={14} /><span className="ml-1.5 whitespace-nowrap">Revoke</span>
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-5 bg-surface border-t border-neutral-border flex items-center justify-between">
          <p className="text-xs text-neutral font-bold uppercase tracking-wider">Showing {users.length} of {meta.total}</p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" className="h-9 w-9 border-neutral-border rounded-xl" disabled={meta.page <= 1 || loading} onClick={() => fetchUsers(meta.page - 1)}><ChevronLeft size={18} /></Button>
            <div className="flex items-center gap-1">{[...Array(meta.totalPages)].map((_, i) => (
              <Button key={i} size="sm" className={cn("h-9 w-9 p-0 font-bold text-xs rounded-xl", meta.page === i + 1 ? "bg-gradient-to-r from-primary to-accent text-white" : "bg-white text-primary border border-neutral-border hover:bg-surface")} onClick={() => fetchUsers(i + 1)}>{i + 1}</Button>
            ))}</div>
            <Button variant="outline" size="icon" className="h-9 w-9 border-neutral-border rounded-xl" disabled={meta.page >= meta.totalPages || loading} onClick={() => fetchUsers(meta.page + 1)}><ChevronRight size={18} /></Button>
          </div>
        </div>
      </Card>
    </AdminLayout>
  );
};

export default UserManagementPage;
