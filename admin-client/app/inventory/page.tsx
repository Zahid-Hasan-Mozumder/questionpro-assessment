'use client';

import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { Plus, Search, Filter, Edit2, Trash2, Package, MoreVertical, ChevronLeft, ChevronRight, AlertTriangle } from 'lucide-react';
import groceryService from '@/api/grocery.service';
import { GroceryItem, CreateGroceryDto, GroceryResponse } from '@/types/grocery.types';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const InventoryPage = () => {
  const [groceries, setGroceries] = useState<GroceryItem[]>([]);
  const [meta, setMeta] = useState<GroceryResponse['meta']>({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<GroceryItem | null>(null);
  const [formData, setFormData] = useState<CreateGroceryDto>({ name: '', price: 0, inventory: 0, description: '' });

  const fetchGroceries = async (page = 1) => {
    try {
      setLoading(true);
      const data = await groceryService.getGroceries({ search: search || undefined, page, limit: 10 });
      setGroceries(data.items || []);
      setMeta(data.meta || { total: 0, page: 1, limit: 10, totalPages: 1 });
    } catch (error) {
      toast.error('Failed to load inventory');
      setGroceries([]);
    } finally { setLoading(false); }
  };

  useEffect(() => {
    const timer = setTimeout(() => { fetchGroceries(1); }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  const handleOpenModal = (item?: GroceryItem) => {
    if (item) {
      setEditingItem(item);
      setFormData({ name: item.name, price: item.price, inventory: item.inventory, description: item.description || '' });
    } else {
      setEditingItem(null);
      setFormData({ name: '', price: 0, inventory: 0, description: '' });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => { setShowModal(false); setEditingItem(null); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingItem) { await groceryService.updateGrocery(editingItem.id, formData); toast.success('Item updated successfully'); }
      else { await groceryService.createGrocery(formData); toast.success('Item added successfully'); }
      handleCloseModal();
      fetchGroceries(meta.page);
    } catch (error) { toast.error('Operation failed'); }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    try { await groceryService.deleteGrocery(id); toast.success('Item deleted'); fetchGroceries(meta.page); }
    catch (error) { toast.error('Delete failed'); }
  };

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-primary">Inventory Management</h1>
          <p className="text-neutral font-medium mt-1">Manage your grocery stock and product catalog.</p>
        </div>
        <Button className="h-12 px-8 bg-gradient-to-r from-primary to-accent text-white font-bold rounded-xl shadow-lg shadow-primary/20 flex gap-2" onClick={() => handleOpenModal()}>
          <Plus size={18} /> Add Product
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <Card className="p-5 border border-neutral-border bg-white shadow-blue-sm flex items-center gap-5 rounded-2xl">
          <div className="p-3.5 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg"><Package size={22} /></div>
          <div><p className="text-[10px] font-bold text-neutral uppercase tracking-wider">Total Products</p><p className="text-2xl font-extrabold text-primary">{meta.total}</p></div>
        </Card>
        <Card className="p-5 border border-neutral-border bg-white shadow-blue-sm flex items-center gap-5 rounded-2xl">
          <div className="p-3.5 rounded-xl bg-gradient-to-br from-amber-400 to-amber-500 text-white shadow-lg"><AlertTriangle size={22} /></div>
          <div><p className="text-[10px] font-bold text-neutral uppercase tracking-wider">Low Stock</p><p className="text-2xl font-extrabold text-primary">{groceries.filter(g => g.inventory > 0 && g.inventory <= 10).length}</p></div>
        </Card>
        <Card className="p-5 border border-neutral-border bg-white shadow-blue-sm flex items-center gap-5 rounded-2xl">
          <div className="p-3.5 rounded-xl bg-gradient-to-br from-rose-400 to-rose-500 text-white shadow-lg"><Package size={22} /></div>
          <div><p className="text-[10px] font-bold text-neutral uppercase tracking-wider">Out of Stock</p><p className="text-2xl font-extrabold text-primary">{groceries.filter(g => g.inventory === 0).length}</p></div>
        </Card>
      </div>

      <Card className="border border-neutral-border shadow-blue-sm overflow-hidden rounded-2xl bg-white">
        <div className="p-5 border-b border-neutral-border flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral" size={16} />
            <Input className="pl-10 h-11 bg-surface border-neutral-border focus:ring-2 focus:ring-primary/10 focus:border-primary rounded-xl" placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto">
            <Button variant="outline" className="h-11 border-neutral-border text-primary font-semibold flex gap-2 flex-1 md:flex-none rounded-xl"><Filter size={16} /> Filter</Button>
            <Button variant="outline" size="icon" className="h-11 w-11 border-neutral-border text-neutral rounded-xl"><MoreVertical size={16} /></Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead><tr className="bg-surface text-[11px] font-bold text-neutral uppercase tracking-wider">
              <th className="py-4 px-6">Product Name</th><th className="py-4 px-6">Description</th><th className="py-4 px-6">Price</th><th className="py-4 px-6">Inventory</th><th className="py-4 px-6 text-right">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-neutral-border">
              {loading ? [1,2,3,4,5].map(i => <tr key={i}><td colSpan={5} className="py-6 px-6"><div className="h-12 w-full shimmer rounded-lg" /></td></tr>) :
              groceries.length === 0 ? <tr><td colSpan={5} className="py-24 text-center"><Package className="mx-auto h-16 w-16 text-neutral/20 mb-6" /><p className="text-xl font-bold text-primary">No products found</p><p className="text-neutral font-medium mt-2">Your inventory is empty.</p></td></tr> :
              groceries.map((item) => (
                <tr key={item.id} className="hover:bg-surface/50 transition-colors group">
                  <td className="py-4 px-6"><p className="text-sm font-bold text-primary group-hover:text-accent transition-colors truncate">{item.name}</p><p className="text-[10px] text-neutral font-mono mt-1">#{item.id.slice(-8).toUpperCase()}</p></td>
                  <td className="py-4 px-6"><p className="text-xs text-neutral font-medium truncate max-w-[200px]">{item.description || 'No description.'}</p></td>
                  <td className="py-4 px-6"><span className="text-base font-extrabold text-primary">${item.price.toFixed(2)}</span></td>
                  <td className="py-4 px-6">
                    <div className="max-w-[180px]">
                      <div className="flex justify-between items-center mb-2">
                        <span className={cn("text-[10px] font-bold uppercase", item.inventory <= 5 ? "text-rose-600" : item.inventory <= 20 ? "text-amber-600" : "text-emerald-600")}>{item.inventory <= 5 ? 'Critical' : item.inventory <= 20 ? 'Low Stock' : 'In Stock'}</span>
                        <span className="text-[10px] font-bold text-neutral">{item.inventory} units</span>
                      </div>
                      <div className="h-2 w-full bg-blue-50 rounded-full overflow-hidden border border-neutral-border">
                        <div className={cn("h-full transition-all duration-500 rounded-full", item.inventory <= 5 ? "bg-rose-500" : item.inventory <= 20 ? "bg-amber-500" : "bg-gradient-to-r from-blue-500 to-accent")} style={{ width: `${Math.min((item.inventory / 100) * 100, 100)}%` }} />
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="outline" size="icon" className="h-9 w-9 border-neutral-border text-neutral hover:text-primary hover:bg-surface rounded-xl" onClick={() => handleOpenModal(item)}><Edit2 size={15} /></Button>
                      <Button variant="outline" size="icon" className="h-9 w-9 border-neutral-border text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl" onClick={() => handleDelete(item.id)}><Trash2 size={15} /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-5 bg-surface border-t border-neutral-border flex items-center justify-between">
          <p className="text-xs text-neutral font-bold uppercase tracking-wider">Showing {groceries.length} of {meta.total}</p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" className="h-9 w-9 border-neutral-border rounded-xl" disabled={meta.page <= 1 || loading} onClick={() => fetchGroceries(meta.page - 1)}><ChevronLeft size={18} /></Button>
            <div className="flex items-center gap-1">{[...Array(meta.totalPages)].map((_, i) => (
              <Button key={i} size="sm" className={cn("h-9 w-9 p-0 font-bold text-xs rounded-xl", meta.page === i + 1 ? "bg-gradient-to-r from-primary to-accent text-white" : "bg-white text-primary border border-neutral-border hover:bg-surface")} onClick={() => fetchGroceries(i + 1)}>{i + 1}</Button>
            ))}</div>
            <Button variant="outline" size="icon" className="h-9 w-9 border-neutral-border rounded-xl" disabled={meta.page >= meta.totalPages || loading} onClick={() => fetchGroceries(meta.page + 1)}><ChevronRight size={18} /></Button>
          </div>
        </div>
      </Card>

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="sm:max-w-[550px] rounded-2xl border border-neutral-border shadow-blue-xl p-8">
          <DialogHeader className="mb-6"><DialogTitle className="text-2xl font-extrabold text-primary">{editingItem ? 'Edit Product' : 'Add New Product'}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-[11px] font-bold uppercase text-neutral tracking-widest">Product Name</Label>
              <Input id="name" required className="h-12 bg-surface border-neutral-border focus:ring-2 focus:ring-primary/10 focus:border-primary rounded-xl font-semibold" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} placeholder="e.g. Organic Bananas" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2"><Label htmlFor="price" className="text-[11px] font-bold uppercase text-neutral tracking-widest">Price ($)</Label><Input id="price" type="number" step="0.01" required className="h-12 bg-surface border-neutral-border focus:ring-2 focus:ring-primary/10 focus:border-primary rounded-xl font-bold" value={formData.price} onChange={(e) => setFormData({...formData, price: parseFloat(e.target.value)})} placeholder="0.00" /></div>
              <div className="space-y-2"><Label htmlFor="inventory" className="text-[11px] font-bold uppercase text-neutral tracking-widest">Inventory</Label><Input id="inventory" type="number" required className="h-12 bg-surface border-neutral-border focus:ring-2 focus:ring-primary/10 focus:border-primary rounded-xl font-bold" value={formData.inventory} onChange={(e) => setFormData({...formData, inventory: parseInt(e.target.value)})} placeholder="0" /></div>
            </div>
            <div className="space-y-2"><Label htmlFor="description" className="text-[11px] font-bold uppercase text-neutral tracking-widest">Description</Label>
              <textarea id="description" className="flex min-h-[100px] w-full rounded-xl border border-neutral-border bg-surface px-4 py-3 text-sm font-medium shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/10" rows={3} value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} placeholder="Brief description..." />
            </div>
            <DialogFooter className="pt-6">
              <Button type="button" variant="ghost" onClick={handleCloseModal} className="font-bold text-neutral hover:text-primary px-6 rounded-xl">Cancel</Button>
              <Button type="submit" className="h-12 px-10 bg-gradient-to-r from-primary to-accent text-white font-bold rounded-xl shadow-lg shadow-primary/20">{editingItem ? 'Update Product' : 'Add Product'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default InventoryPage;
