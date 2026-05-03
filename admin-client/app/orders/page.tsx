'use client';

import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { Search, Eye, Calendar, User, DollarSign, Filter, MoreVertical, ChevronLeft, ChevronRight, ShoppingCart } from 'lucide-react';
import orderService from '@/api/order.service';
import toast from 'react-hot-toast';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const OrdersPage = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchOrders = async () => {
    try { setLoading(true); const data = await orderService.getAllOrders(); setOrders(data || []); }
    catch (error) { toast.error('Failed to load orders'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchOrders(); }, []);

  const getStatusStyle = (status: string) => {
    switch (status?.toUpperCase()) {
      case 'COMPLETED': return "bg-emerald-50 text-emerald-600 border-emerald-100";
      case 'PENDING': return "bg-amber-50 text-amber-600 border-amber-100";
      case 'CANCELLED': return "bg-rose-50 text-rose-600 border-rose-100";
      default: return "bg-blue-50 text-blue-600 border-blue-100";
    }
  };

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-primary">Orders Management</h1>
          <p className="text-neutral font-medium mt-1">Track and manage customer transactions.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="h-11 border-neutral-border text-primary font-semibold flex gap-2 rounded-xl"><Calendar size={18} /> Today</Button>
          <Button className="h-11 px-6 bg-gradient-to-r from-primary to-accent text-white font-bold rounded-xl shadow-lg shadow-primary/20 flex gap-2">Export</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <Card className="p-5 border border-neutral-border bg-white shadow-blue-sm flex items-center gap-5 rounded-2xl">
          <div className="p-3.5 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg"><ShoppingCart size={22} /></div>
          <div><p className="text-[10px] font-bold text-neutral uppercase tracking-wider">Total Volume</p><p className="text-2xl font-extrabold text-primary">{orders.length} Orders</p></div>
        </Card>
        <Card className="p-5 border border-neutral-border bg-white shadow-blue-sm flex items-center gap-5 rounded-2xl">
          <div className="p-3.5 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-500 text-white shadow-lg"><DollarSign size={22} /></div>
          <div><p className="text-[10px] font-bold text-neutral uppercase tracking-wider">Total Revenue</p><p className="text-2xl font-extrabold text-primary">${orders.reduce((acc, o) => acc + (o.totalAmount || 0), 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</p></div>
        </Card>
        <Card className="p-5 border border-neutral-border bg-white shadow-blue-sm flex items-center gap-5 rounded-2xl">
          <div className="p-3.5 rounded-xl bg-gradient-to-br from-violet-400 to-violet-500 text-white shadow-lg"><User size={22} /></div>
          <div><p className="text-[10px] font-bold text-neutral uppercase tracking-wider">Active Customers</p><p className="text-2xl font-extrabold text-primary">{new Set(orders.map(o => o.user?.email)).size} Unique</p></div>
        </Card>
      </div>

      <Card className="border border-neutral-border shadow-blue-sm overflow-hidden rounded-2xl bg-white">
        <div className="p-5 border-b border-neutral-border flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral" size={16} />
            <Input className="pl-10 h-11 bg-surface border-neutral-border focus:ring-2 focus:ring-primary/10 focus:border-primary rounded-xl" placeholder="Search by Order ID or Email..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto">
            <Button variant="outline" className="h-11 border-neutral-border text-primary font-semibold flex gap-2 flex-1 md:flex-none rounded-xl"><Filter size={16} /> Status</Button>
            <Button variant="outline" size="icon" className="h-11 w-11 border-neutral-border text-neutral rounded-xl"><MoreVertical size={16} /></Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead><tr className="bg-surface text-[11px] font-bold text-neutral uppercase tracking-wider">
              <th className="py-4 px-6">Order Info</th><th className="py-4 px-6">Customer</th><th className="py-4 px-6">Date</th><th className="py-4 px-6">Amount</th><th className="py-4 px-6">Status</th><th className="py-4 px-6 text-right">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-neutral-border">
              {loading ? [1,2,3,4,5].map(i => <tr key={i}><td colSpan={6} className="py-6 px-6"><div className="h-12 w-full shimmer rounded-lg" /></td></tr>) :
              orders.length === 0 ? <tr><td colSpan={6} className="py-24 text-center"><ShoppingCart className="mx-auto h-16 w-16 text-neutral/20 mb-6" /><p className="text-xl font-bold text-primary">No orders found</p><p className="text-neutral font-medium mt-2">No orders received yet.</p></td></tr> :
              orders.filter(o => o.id.includes(search) || o.user?.email?.toLowerCase().includes(search.toLowerCase())).map((order) => (
                <tr key={order.id} className="hover:bg-surface/50 transition-colors group cursor-pointer">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 border border-neutral-border flex items-center justify-center text-primary shrink-0"><ShoppingCart size={18} /></div>
                      <div><p className="text-sm font-bold text-primary group-hover:text-accent transition-colors">#{order.id.slice(-8).toUpperCase()}</p><p className="text-[10px] text-neutral font-semibold uppercase mt-0.5">{order.items?.length || 0} Items</p></div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center text-[10px] font-bold uppercase shrink-0">{order.user?.email?.charAt(0) || 'A'}</div>
                      <span className="text-sm font-medium text-primary truncate">{order.user?.email || 'Anonymous'}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-sm text-neutral font-medium"><div className="flex items-center gap-2"><Calendar size={14} className="text-neutral/60" />{new Date(order.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</div></td>
                  <td className="py-4 px-6"><span className="text-base font-extrabold text-primary">${(order.totalAmount || 0).toFixed(2)}</span></td>
                  <td className="py-4 px-6"><span className={cn("inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold uppercase border", getStatusStyle(order.status))}>{order.status || 'PROCESSING'}</span></td>
                  <td className="py-4 px-6 text-right"><div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity"><Button variant="outline" size="icon" className="h-9 w-9 border-neutral-border text-neutral hover:text-primary hover:bg-surface rounded-xl"><Eye size={15} /></Button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-5 bg-surface border-t border-neutral-border flex items-center justify-between">
          <p className="text-xs text-neutral font-bold uppercase tracking-wider">Showing {orders.length} records</p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" className="h-9 w-9 border-neutral-border rounded-xl" disabled><ChevronLeft size={18} /></Button>
            <Button size="sm" className="h-9 w-9 p-0 bg-gradient-to-r from-primary to-accent text-white font-bold text-xs rounded-xl">1</Button>
            <Button variant="outline" size="icon" className="h-9 w-9 border-neutral-border rounded-xl" disabled><ChevronRight size={18} /></Button>
          </div>
        </div>
      </Card>
    </AdminLayout>
  );
};

export default OrdersPage;
