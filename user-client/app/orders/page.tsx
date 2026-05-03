'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Navbar from '@/components/Navbar';
import { orderService } from '@/api/order.service';
import { useAuth } from '@/context/AuthContext';
import {
  ShoppingBag, Calendar, Package, ArrowRight,
  CheckCircle2, Clock, AlertCircle, ChevronDown, ChevronUp,
  Truck, RefreshCw,
} from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Order } from '@/types/order';

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: any }> = {
  PENDING: { label: 'Pending', color: 'var(--warning)', bg: 'var(--warning-light)', icon: Clock },
  PROCESSING: { label: 'Processing', color: 'var(--primary)', bg: 'var(--primary-light)', icon: RefreshCw },
  SHIPPED: { label: 'Shipped', color: '#7c3aed', bg: '#ede9fe', icon: Truck },
  DELIVERED: { label: 'Delivered', color: 'var(--success)', bg: 'var(--success-light)', icon: CheckCircle2 },
};

function OrderCard({ order }: { order: Order }) {
  const [expanded, setExpanded] = useState(false);
  const status = STATUS_CONFIG[order.status] ?? STATUS_CONFIG.PENDING;
  const StatusIcon = status.icon;

  return (
    <div
      className="animate-fade-in"
      style={{
        background: '#fff',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-xl)',
        overflow: 'hidden',
        boxShadow: 'var(--shadow-xs)',
        transition: 'box-shadow var(--duration-slow) var(--ease)',
      }}
      onMouseEnter={e => ((e.currentTarget as HTMLElement).style.boxShadow = 'var(--shadow-sm)')}
      onMouseLeave={e => ((e.currentTarget as HTMLElement).style.boxShadow = 'var(--shadow-xs)')}
    >
      {/* Order Header */}
      <div style={{
        padding: '1rem 1.25rem',
        background: 'var(--surface-2)',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '0.75rem',
      }}>
        <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
          {/* Order ID */}
          <div>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.125rem' }}>
              Order ID
            </p>
            <p style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-primary)' }}>
              #{order.id.slice(-8).toUpperCase()}
            </p>
          </div>

          {/* Date */}
          <div>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.125rem' }}>
              Placed On
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
              <Calendar size={13} color="var(--primary)" />
              <p style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                {new Date(order.createdAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
              </p>
            </div>
          </div>

          {/* Total */}
          <div>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.125rem' }}>
              Total
            </p>
            <p style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: '0.9375rem', color: 'var(--text-primary)' }}>
              ${Number(order.totalPrice).toFixed(2)}
            </p>
          </div>

          {/* Tracking */}
          {order.trackingNumber && (
            <div>
              <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.125rem' }}>
                Tracking
              </p>
              <p style={{ fontWeight: 600, fontSize: '0.8125rem', color: 'var(--primary)', fontFamily: 'monospace' }}>
                {order.trackingNumber}
              </p>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {/* Status badge */}
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.375rem',
            padding: '0.3rem 0.75rem', borderRadius: 'var(--radius-full)',
            background: status.bg, color: status.color,
            fontWeight: 700, fontSize: '0.75rem',
          }}>
            <StatusIcon size={12} />
            {status.label}
          </span>

          {/* Expand */}
          {order.items && order.items.length > 0 && (
            <button
              onClick={() => setExpanded(!expanded)}
              style={{
                display: 'flex', alignItems: 'center', gap: '0.25rem',
                padding: '0.3rem 0.625rem', borderRadius: 'var(--radius)',
                background: 'transparent', border: '1px solid var(--border)',
                cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600,
                color: 'var(--text-secondary)', transition: 'all var(--duration)',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--border)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              {order.items.length} item{order.items.length !== 1 ? 's' : ''}
              {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </button>
          )}
        </div>
      </div>

      {/* Order Items */}
      {expanded && order.items && order.items.length > 0 && (
        <div style={{ padding: '1rem 1.25rem' }} className="animate-fade-in">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
            {order.items.map(item => {
              const hasImage = item.groceryItem?.description?.startsWith('http');
              return (
                <div key={item.id} style={{
                  display: 'flex', alignItems: 'center', gap: '0.875rem',
                  padding: '0.75rem',
                  background: 'var(--surface-2)',
                  borderRadius: 'var(--radius)',
                }}>
                  <div style={{
                    width: '3.25rem', height: '3.25rem',
                    background: '#fff',
                    borderRadius: 'var(--radius-sm)',
                    overflow: 'hidden',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0,
                    border: '1px solid var(--border)',
                  }}>
                    {hasImage ? (
                      <img src={item.groceryItem.description!} alt={item.groceryItem.name}
                        style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '0.25rem' }} />
                    ) : (
                      <ShoppingBag size={18} color="var(--text-muted)" strokeWidth={1.5} />
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.groceryItem?.name ?? 'Product'}
                    </p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Qty: {item.quantity} × ${Number(item.price).toFixed(2)}
                    </p>
                  </div>
                  <p style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-primary)', flexShrink: 0 }}>
                    ${(item.quantity * Number(item.price)).toFixed(2)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function OrdersContent() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user, loading: authLoading } = useAuth();
  const searchParams = useSearchParams();
  const isSuccess = searchParams.get('success') === 'true';

  useEffect(() => {
    const fetchOrders = async () => {
      if (authLoading || !user) return;
      try {
        const data = await orderService.getMyOrders();
        setOrders(Array.isArray(data) ? data : []);
      } catch {
        setError('Failed to load your order history.');
      } finally {
        setLoading(false);
      }
    };
    if (!authLoading) {
      setLoading(true);
      fetchOrders();
    }
  }, [user, authLoading]);

  return (
    <main style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />

      <div className="container" style={{ padding: '2.5rem 1.5rem' }}>
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem',
        }}>
          <div>
            <h1 style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontWeight: 800, fontSize: 'clamp(1.5rem, 3vw, 2rem)',
              color: 'var(--text-primary)',
            }}>
              My Orders
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
              Track and manage your past grocery orders
            </p>
          </div>
          <Link href="/" className="btn btn-outline" style={{ borderRadius: 'var(--radius-full)' }}>
            Continue Shopping <ArrowRight size={16} />
          </Link>
        </div>

        {/* Success banner */}
        {isSuccess && (
          <div className="alert alert-success animate-fade-in" style={{ marginBottom: '1.5rem' }}>
            <CheckCircle2 size={18} />
            <strong>Order placed successfully!</strong> Thank you for shopping with FreshMart.
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="skeleton" style={{ height: '5.5rem', borderRadius: 'var(--radius-xl)' }} />
            ))}
          </div>
        ) : error ? (
          <div className="empty-state card card-shadow" style={{ padding: '4rem' }}>
            <div className="empty-state-icon">
              <AlertCircle size={32} />
            </div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Something went wrong</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{error}</p>
            <button className="btn btn-primary" onClick={() => window.location.reload()}>
              Retry
            </button>
          </div>
        ) : !user ? (
          <div className="empty-state card card-shadow" style={{ padding: '4rem' }}>
            <div className="empty-state-icon">
              <Package size={32} />
            </div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Sign in to view orders</h3>
            <Link href="/login" className="btn btn-primary">Sign In</Link>
          </div>
        ) : orders.length === 0 ? (
          <div className="empty-state card card-shadow" style={{ padding: '5rem 2rem' }}>
            <div className="empty-state-icon" style={{ width: '5rem', height: '5rem' }}>
              <Package size={32} />
            </div>
            <h3 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700, fontSize: '1.125rem' }}>
              No orders yet
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', maxWidth: '22rem', textAlign: 'center' }}>
              You haven't placed any orders yet. Start shopping to see your history here!
            </p>
            <Link href="/" className="btn btn-primary">
              Explore Products <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', fontWeight: 500 }}>
              {orders.length} order{orders.length !== 1 ? 's' : ''} found
            </p>
            {orders.map((order, i) => (
              <div key={order.id} style={{ animationDelay: `${i * 60}ms` }}>
                <OrderCard order={order} />
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={
      <main style={{ minHeight: '100vh', background: 'var(--bg)' }}>
        <Navbar />
        <div className="container" style={{ padding: '2.5rem 1.5rem' }}>
          <div className="skeleton" style={{ height: '3rem', width: '20rem', marginBottom: '2rem' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="skeleton" style={{ height: '8rem', borderRadius: 'var(--radius-xl)' }} />
            ))}
          </div>
        </div>
      </main>
    }>
      <OrdersContent />
    </Suspense>
  );
}
