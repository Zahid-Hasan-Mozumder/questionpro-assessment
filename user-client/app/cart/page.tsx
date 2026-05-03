'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import CartItem from '@/components/CartItem';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { orderService } from '@/api/order.service';
import {
  ShoppingBag, ArrowRight, Trash2, ShoppingCart,
  CheckSquare, Square, AlertCircle,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function CartPage() {
  const { items, summary, loading, clearCart, refreshCart, updateItem } = useCart();
  const { user, loading: authLoading } = useAuth();
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [selectingAll, setSelectingAll] = useState(false);
  const router = useRouter();

  // Redirect if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const allChecked = items.length > 0 && items.every(i => i.isChecked);
  const checkedCount = items.filter(i => i.isChecked).length;

  const handleSelectAll = async () => {
    setSelectingAll(true);
    try {
      const newChecked = !allChecked;
      await Promise.all(items.map(item => updateItem(item.id, { isChecked: newChecked })));
    } finally {
      setSelectingAll(false);
    }
  };

  const handleDeleteChecked = async () => {
    const checkedItems = items.filter(i => i.isChecked);
    for (const item of checkedItems) {
      await useCartRemove(item.id);
    }
  };

  // We need removeItem from useCart
  const { removeItem } = useCart();
  const useCartRemove = removeItem;

  const handlePlaceOrder = async () => {
    if (!summary || summary.itemCount === 0) {
      setOrderError('Please select at least one item to place an order.');
      return;
    }
    setOrderError(null);
    setIsPlacingOrder(true);
    try {
      await orderService.createOrder();
      await refreshCart();
      router.push('/orders?success=true');
    } catch (error: any) {
      const msg = error.response?.data?.message;
      setOrderError(Array.isArray(msg) ? msg.join('. ') : msg || 'Failed to place order. Please try again.');
    } finally {
      setIsPlacingOrder(false);
    }
  };

  if (authLoading) {
    return (
      <main style={{ minHeight: '100vh', background: 'var(--bg)' }}>
        <Navbar />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
          <div className="spinner" style={{ width: '2.5rem', height: '2.5rem', borderTopColor: 'var(--primary)', borderWidth: '3px' }} />
        </div>
      </main>
    );
  }

  if (!user) return null;

  return (
    <main style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />

      <div className="container" style={{ padding: '2rem 1.5rem' }}>
        {/* Page title */}
        <div style={{ marginBottom: '1.5rem' }}>
          <h1 style={{
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontWeight: 800,
            fontSize: 'clamp(1.5rem, 3vw, 2rem)',
            color: 'var(--text-primary)',
          }}>
            Shopping Cart
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            {items.length} item{items.length !== 1 ? 's' : ''} in your cart
          </p>
        </div>

        <div className="cart-layout" style={{
          display: 'grid',
          gridTemplateColumns: '1fr 22rem',
          gap: '1.5rem',
          alignItems: 'start',
        }}>

          {/* ─── Left: Item List ─── */}
          <div style={{
            background: '#fff',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-xl)',
            overflow: 'hidden',
          }}>
            {/* Select All Bar */}
            {items.length > 0 && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.875rem 1.25rem',
                borderBottom: '1px solid var(--border)',
                background: 'var(--surface-2)',
              }}>
                <button
                  onClick={handleSelectAll}
                  disabled={selectingAll || loading}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontWeight: 600,
                    fontSize: '0.8125rem',
                    color: 'var(--text-primary)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: 0,
                  }}
                >
                  {allChecked
                    ? <CheckSquare size={16} color="var(--primary)" />
                    : <Square size={16} color="var(--text-muted)" />
                  }
                  SELECT ALL ({items.length} ITEM{items.length !== 1 ? 'S' : ''})
                </button>

                {checkedCount > 0 && (
                  <button
                    onClick={handleDeleteChecked}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.375rem',
                      fontWeight: 600,
                      fontSize: '0.8125rem',
                      color: 'var(--danger)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    <Trash2 size={14} /> DELETE ({checkedCount})
                  </button>
                )}
              </div>
            )}

            {/* Items */}
            {loading && items.length === 0 ? (
              <div style={{ padding: '1rem' }}>
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="skeleton" style={{ height: '6rem', borderRadius: 'var(--radius)', marginBottom: '0.75rem' }} />
                ))}
              </div>
            ) : items.length === 0 ? (
              <div className="empty-state" style={{ padding: '5rem 2rem' }}>
                <div className="empty-state-icon" style={{ width: '5rem', height: '5rem' }}>
                  <ShoppingCart size={28} />
                </div>
                <h3 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700, fontSize: '1.125rem' }}>
                  Your cart is empty
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', maxWidth: '20rem', textAlign: 'center' }}>
                  Looks like you haven't added any items yet.
                </p>
                <Link href="/" className="btn btn-primary">
                  Continue Shopping <ArrowRight size={16} />
                </Link>
              </div>
            ) : (
              items.map(item => <CartItem key={item.id} item={item} />)
            )}
          </div>

          {/* ─── Right: Cart Summary ─── */}
          <div style={{ position: 'sticky', top: '5.5rem' }}>
            <div style={{
              background: '#fff',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-xl)',
              overflow: 'hidden',
            }}>
              {/* Header */}
              <div style={{
                padding: '1.25rem',
                borderBottom: '1px solid var(--border)',
              }}>
                <h2 style={{
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  fontWeight: 800,
                  fontSize: '1.125rem',
                  color: 'var(--text-primary)',
                }}>
                  Cart Summary
                </h2>
              </div>

              <div style={{ padding: '1.25rem' }}>
                {/* Summary rows */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                      Subtotal ({summary?.itemCount ?? 0} items)
                    </span>
                    <span style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-primary)' }}>
                      ${Number(summary?.totalPrice ?? 0).toFixed(2)}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Shipping</span>
                    <span style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--success)' }}>FREE</span>
                  </div>

                  <div style={{ height: '1px', background: 'var(--border)', margin: '0.25rem 0' }} />

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-primary)' }}>Total</span>
                    <span style={{
                      fontWeight: 800,
                      fontSize: '1.25rem',
                      color: 'var(--text-primary)',
                      fontFamily: "'Plus Jakarta Sans', sans-serif",
                    }}>
                      ${Number(summary?.totalPrice ?? 0).toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Error */}
                {orderError && (
                  <div className="alert alert-danger animate-fade-in" style={{ marginBottom: '1rem', fontSize: '0.8125rem' }}>
                    <AlertCircle size={14} />
                    {orderError}
                  </div>
                )}

                {/* Place Order CTA */}
                <button
                  onClick={handlePlaceOrder}
                  disabled={isPlacingOrder || !summary || summary.itemCount === 0}
                  style={{
                    width: '100%',
                    padding: '0.9375rem',
                    background: (isPlacingOrder || !summary || summary.itemCount === 0)
                      ? 'var(--surface-2)'
                      : 'var(--orange)',
                    color: (isPlacingOrder || !summary || summary.itemCount === 0)
                      ? 'var(--text-muted)'
                      : '#fff',
                    border: 'none',
                    borderRadius: 'var(--radius)',
                    fontWeight: 800,
                    fontSize: '1rem',
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                    cursor: (isPlacingOrder || !summary || summary.itemCount === 0) ? 'not-allowed' : 'pointer',
                    transition: 'all var(--duration)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    boxShadow: (summary && summary.itemCount > 0) ? 'var(--shadow-orange)' : 'none',
                  }}
                  onMouseEnter={e => {
                    if (summary && summary.itemCount > 0)
                      (e.currentTarget.style.background = 'var(--orange-hover)');
                  }}
                  onMouseLeave={e => {
                    if (summary && summary.itemCount > 0)
                      (e.currentTarget.style.background = 'var(--orange)');
                  }}
                >
                  {isPlacingOrder ? (
                    <div className="spinner" style={{ borderTopColor: '#fff' }} />
                  ) : (
                    <>
                      <ShoppingBag size={18} />
                      Place an Order
                    </>
                  )}
                </button>

                {(!summary || summary.itemCount === 0) && items.length > 0 && (
                  <p style={{
                    textAlign: 'center',
                    fontSize: '0.75rem',
                    color: 'var(--text-muted)',
                    marginTop: '0.625rem',
                  }}>
                    Check items above to include them in your order
                  </p>
                )}

                {/* Continue Shopping */}
                <Link
                  href="/"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.375rem',
                    marginTop: '1rem',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    color: 'var(--primary)',
                    textDecoration: 'none',
                  }}
                >
                  Continue Shopping <ArrowRight size={14} />
                </Link>
              </div>
            </div>

            {/* Clear Cart */}
            {items.length > 0 && (
              <button
                onClick={clearCart}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.375rem',
                  width: '100%',
                  marginTop: '0.75rem',
                  padding: '0.625rem',
                  fontSize: '0.8125rem',
                  fontWeight: 500,
                  color: 'var(--text-muted)',
                  background: 'transparent',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius)',
                  cursor: 'pointer',
                  transition: 'all var(--duration)',
                }}
                onMouseEnter={e => {
                  (e.currentTarget.style.background = 'var(--danger-light)');
                  (e.currentTarget.style.color = 'var(--danger)');
                  (e.currentTarget.style.borderColor = 'var(--danger)');
                }}
                onMouseLeave={e => {
                  (e.currentTarget.style.background = 'transparent');
                  (e.currentTarget.style.color = 'var(--text-muted)');
                  (e.currentTarget.style.borderColor = 'var(--border)');
                }}
              >
                <Trash2 size={14} /> Clear All Items
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile: responsive grid fix */}
      <style>{`
        @media (max-width: 768px) {
          .cart-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </main>
  );
}
