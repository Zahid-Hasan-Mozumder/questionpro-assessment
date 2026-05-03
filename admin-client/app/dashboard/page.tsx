'use client';

import React, { useEffect, useState } from 'react';
import AdminLayout from '@/components/AdminLayout';
import groceryService from '@/api/grocery.service';
import orderService from '@/api/order.service';
import userService from '@/api/user.service';
import { Card } from '@/components/ui/card';
import { 
  ArrowUpRight, 
  ArrowDownRight, 
  Package, 
  ShoppingCart, 
  TrendingUp, 
  Users,
  MoreHorizontal
} from 'lucide-react';
import { cn } from '@/lib/utils';

const DashboardPage = () => {
  const [stats, setStats] = useState({
    totalGroceries: 0,
    totalOrders: 0,
    totalRevenue: 0,
    totalUsers: 0
  });
  const [inventoryAlerts, setInventoryAlerts] = useState<any[]>([]);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [groceriesResponse, orders, usersResponse] = await Promise.all([
          groceryService.getGroceries({ limit: 100 }),
          orderService.getAllOrders(),
          userService.getUsers({ limit: 1 }) // Just to get the total count in meta
        ]);
        
        const totalRevenue = orders.reduce((acc: number, order: any) => acc + (order.totalAmount || 0), 0);
        
        setStats({
          totalGroceries: groceriesResponse.meta.total || 0,
          totalOrders: orders.length || 0,
          totalRevenue,
          totalUsers: usersResponse.meta.total || 0
        });
        
        // Dynamic Inventory Alerts
        const alerts = (groceriesResponse.items || [])
          .filter(item => item.inventory <= 15)
          .sort((a, b) => a.inventory - b.inventory)
          .slice(0, 3)
          .map(item => ({
            name: item.name,
            stock: item.inventory,
            status: item.inventory === 0 ? 'Out of Stock' : item.inventory <= 5 ? 'Critical' : 'Low Stock',
            color: item.inventory === 0 ? 'text-neutral' : item.inventory <= 5 ? 'text-rose-600' : 'text-amber-600',
            bgColor: item.inventory === 0 ? 'bg-neutral-light' : item.inventory <= 5 ? 'bg-rose-50' : 'bg-amber-50'
          }));
        
        setInventoryAlerts(alerts);
        setRecentOrders(orders.slice(0, 5));
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const statCards = [
    { 
      label: 'Total Products', 
      value: stats.totalGroceries, 
      icon: Package, 
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      iconGradient: 'from-blue-500 to-blue-600',
      trend: '+12.5%',
      trendUp: true
    },
    { 
      label: 'Total Orders', 
      value: stats.totalOrders, 
      icon: ShoppingCart, 
      color: 'text-sky-600',
      bgColor: 'bg-sky-50',
      iconGradient: 'from-sky-500 to-sky-600',
      trend: '+5.2%',
      trendUp: true
    },
    { 
      label: 'Revenue', 
      value: `$${stats.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 
      icon: TrendingUp, 
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
      iconGradient: 'from-indigo-500 to-indigo-600',
      trend: '+18.4%',
      trendUp: true
    },
    { 
      label: 'Total Users', 
      value: stats.totalUsers, 
      icon: Users, 
      color: 'text-violet-600',
      bgColor: 'bg-violet-50',
      iconGradient: 'from-violet-500 to-violet-600',
      trend: '+3.4%',
      trendUp: true
    },
  ];

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-primary mb-1">Dashboard Overview</h1>
        <p className="text-neutral font-medium">Welcome back. Here's what's happening with your store today.</p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-10">
        {statCards.map((stat, i) => (
          <Card key={i} className="p-6 bg-white border border-neutral-border shadow-blue-sm hover:shadow-blue-md transition-all duration-300 overflow-hidden rounded-sm group">
            <div className="flex justify-between items-start mb-5">
              <div className={`p-3 rounded-lg bg-gradient-to-br ${stat.iconGradient} text-white shadow-lg shadow-${stat.iconGradient.split('-')[1]}/20`}>
                <stat.icon size={22} />
              </div>
              <div className={`flex items-center gap-1 text-sm font-bold ${stat.trendUp ? 'text-emerald-600' : 'text-rose-600'} bg-emerald-50 px-2 py-0.5 rounded-full`}>
                {stat.trendUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                {stat.trend}
              </div>
            </div>
            <div>
              <p className="text-neutral text-xs font-semibold mb-1 uppercase tracking-wider">{stat.label}</p>
              <h2 className="text-3xl font-extrabold text-primary tracking-tight">
                {loading ? <div className="h-9 w-24 shimmer rounded-lg" /> : stat.value}
              </h2>
              <p className="text-[11px] text-neutral mt-2 font-medium">vs last 30 days</p>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Sales Activity Chart */}
        <Card className="xl:col-span-2 p-8 bg-white border border-neutral-border shadow-blue-sm rounded-2xl overflow-hidden">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-lg font-bold text-primary">Sales Activity</h3>
            <div className="flex gap-2">
              <button className="px-4 py-1.5 text-xs font-bold bg-surface text-primary border border-neutral-border rounded-full hover:bg-neutral-border transition-colors">Weekly</button>
              <button className="px-4 py-1.5 text-xs font-bold bg-gradient-to-r from-primary to-accent text-white rounded-full shadow-lg shadow-primary/15">Monthly</button>
            </div>
          </div>
          
          <div className="h-[300px] flex items-end gap-2.5 px-2">
            {[65, 45, 75, 55, 90, 40, 80, 60, 50, 70, 85, 35].map((height, i) => (
              <div key={i} className="flex-1 flex flex-col items-center group">
                <div 
                  className="w-full bg-blue-50 group-hover:bg-blue-100 transition-all rounded-t-xl relative cursor-pointer"
                  style={{ height: `${height}%` }}
                >
                  <div className="absolute inset-x-1 bottom-0 bg-gradient-to-t from-primary to-accent rounded-t-lg transition-all opacity-15 group-hover:opacity-100" style={{ height: '100%' }}></div>
                  {/* Tooltip on hover */}
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-primary text-white text-[10px] font-bold py-1 px-2 rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    {height}%
                  </div>
                </div>
                <span className="text-[10px] text-neutral mt-3 font-bold uppercase">{['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'][i]}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Top Products / Inventory Status */}
        <Card className="p-8 bg-white border border-neutral-border shadow-blue-sm flex flex-col rounded-2xl overflow-hidden">
          <h3 className="text-lg font-bold text-primary mb-6">Inventory Alerts</h3>
          <div className="space-y-3 flex-1">
            {loading ? (
              [1, 2, 3].map(i => <div key={i} className="h-16 w-full shimmer rounded-xl" />)
            ) : inventoryAlerts.length > 0 ? (
              inventoryAlerts.map((item, i) => (
                <div key={i} className="flex items-center gap-4 p-3.5 rounded-xl border border-neutral-border hover:border-primary-light/30 hover:bg-blue-50/50 transition-all group">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${item.bgColor} ${item.color}`}>
                    {item.name.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-primary">{item.name}</p>
                    <p className="text-[11px] text-neutral font-semibold">{item.stock} units left</p>
                  </div>
                  <span className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full ${item.bgColor} ${item.color}`}>
                    {item.status}
                  </span>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center py-10">
                <Package className="h-12 w-12 text-neutral/20 mb-4" />
                <p className="text-sm font-bold text-primary">All stock levels healthy</p>
                <p className="text-xs text-neutral">No inventory alerts at this time.</p>
              </div>
            )}
          </div>
          <button className="w-full mt-6 py-3 bg-surface text-primary text-sm font-bold rounded-xl border border-neutral-border hover:bg-blue-50 hover:border-primary-light/30 transition-all">
            View Full Inventory
          </button>
        </Card>
      </div>

      {/* Recent Transactions Table */}
      <Card className="mt-8 bg-white border border-neutral-border shadow-blue-sm overflow-hidden rounded-2xl">
        <div className="p-6 border-b border-neutral-border flex justify-between items-center">
          <h3 className="text-lg font-bold text-primary">Recent Transactions</h3>
          <button className="p-2 text-neutral hover:bg-surface rounded-xl transition-colors">
            <MoreHorizontal size={20} />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface text-[11px] font-bold text-neutral uppercase tracking-wider">
                <th className="py-4 px-6">Transaction ID</th>
                <th className="py-4 px-6">Customer</th>
                <th className="py-4 px-6">Date</th>
                <th className="py-4 px-6">Amount</th>
                <th className="py-4 px-6">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-border">
              {loading ? (
                [1, 2, 3].map(i => (
                  <tr key={i}>
                    <td colSpan={5} className="py-6 px-6">
                      <div className="h-10 w-full shimmer rounded-lg" />
                    </td>
                  </tr>
                ))
              ) : recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-neutral font-medium italic">No recent transactions found.</td>
                </tr>
              ) : (
                recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-surface/50 transition-colors group cursor-pointer">
                    <td className="py-4 px-6">
                      <span className="text-sm font-bold text-primary group-hover:text-accent transition-colors">#{order.id.slice(-8).toUpperCase()}</span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center text-[10px] font-bold text-primary border border-neutral-border">
                          {order.user?.email?.charAt(0).toUpperCase() || 'A'}
                        </div>
                        <span className="text-sm font-medium text-primary">{order.user?.email || 'Anonymous'}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-sm text-neutral font-medium">
                      {new Date(order.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-sm font-bold text-primary">${(order.totalAmount || 0).toFixed(2)}</span>
                    </td>
                    <td className="py-4 px-6">
                      <span className={cn(
                        "text-[10px] font-bold uppercase px-3 py-1 rounded-full",
                        order.status === 'COMPLETED' ? "bg-emerald-50 text-emerald-600" : 
                        order.status === 'PENDING' ? "bg-amber-50 text-amber-600" : 
                        "bg-blue-50 text-blue-600"
                      )}>
                        {order.status || 'PROCESSING'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </AdminLayout>
  );
};

export default DashboardPage;
