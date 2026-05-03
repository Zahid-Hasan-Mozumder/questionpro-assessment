'use client';

import React, { useState } from 'react';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { CartItem as CartItemType } from '@/types/cart';
import Link from 'next/link';

interface CartItemProps {
  item: CartItemType;
  onSelectAll?: boolean;
}

const CartItem: React.FC<CartItemProps> = ({ item }) => {
  const { updateItem, removeItem } = useCart();
  const [updating, setUpdating] = useState(false);
  const [removing, setRemoving] = useState(false);

  const hasImage = item.groceryItem.description && (
    item.groceryItem.description.startsWith('http') ||
    item.groceryItem.description.startsWith('/')
  );

  const handleCheck = async (checked: boolean) => {
    setUpdating(true);
    try {
      await updateItem(item.id, { isChecked: checked });
    } finally {
      setUpdating(false);
    }
  };

  const handleQuantity = async (delta: number) => {
    const newQty = item.quantity + delta;
    if (newQty < 1) return;
    setUpdating(true);
    try {
      await updateItem(item.id, { quantity: newQty });
    } finally {
      setUpdating(false);
    }
  };

  const handleRemove = async () => {
    setRemoving(true);
    try {
      await removeItem(item.id);
    } finally {
      setRemoving(false);
    }
  };

  const itemTotal = Number(item.groceryItem.price) * item.quantity;

  return (
    <div
      className="animate-fade-in"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        padding: '1rem 1.25rem',
        background: '#fff',
        borderBottom: '1px solid var(--border)',
        opacity: removing ? 0.5 : 1,
        transition: 'opacity 0.2s',
      }}
    >
      {/* Checkbox */}
      <input
        type="checkbox"
        checked={item.isChecked}
        onChange={e => handleCheck(e.target.checked)}
        disabled={updating}
        style={{
          width: '1rem',
          height: '1rem',
          flexShrink: 0,
          cursor: 'pointer',
          accentColor: 'var(--primary)',
        }}
      />

      {/* Product Image */}
      <div style={{
        width: '5rem',
        height: '5rem',
        background: 'var(--surface-2)',
        borderRadius: 'var(--radius)',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}>
        {hasImage ? (
          <img
            src={item.groceryItem.description!}
            alt={item.groceryItem.name}
            style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '0.5rem' }}
          />
        ) : (
          <ShoppingBag size={24} color="var(--text-muted)" strokeWidth={1.5} />
        )}
      </div>

      {/* Name & Description */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <Link href={`/product/${item.groceryItem.id}`}>
          <h4 style={{
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontWeight: 700,
            fontSize: '0.9375rem',
            color: 'var(--text-primary)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            marginBottom: '0.125rem',
            cursor: 'pointer',
          }}>
            {item.groceryItem.name}
          </h4>
        </Link>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 400 }}>
          Grocery & Essentials
        </p>
        {/* Price on mobile */}
        <p style={{
          fontSize: '1rem',
          fontWeight: 800,
          color: 'var(--orange)',
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          marginTop: '0.25rem',
        }}>
          ${Number(item.groceryItem.price).toFixed(2)}
        </p>
      </div>

      {/* Quantity Stepper */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        flexShrink: 0,
      }}>
        <button
          onClick={() => handleQuantity(-1)}
          disabled={updating || item.quantity <= 1}
          style={{
            width: '1.75rem',
            height: '1.75rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'var(--surface-2)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)',
            cursor: item.quantity <= 1 ? 'not-allowed' : 'pointer',
            color: item.quantity <= 1 ? 'var(--text-muted)' : 'var(--text-primary)',
            fontSize: '1rem',
            lineHeight: 1,
            transition: 'all var(--duration)',
          }}
          onMouseEnter={e => {
            if (item.quantity > 1) (e.currentTarget.style.background = 'var(--border)');
          }}
          onMouseLeave={e => (e.currentTarget.style.background = 'var(--surface-2)')}
        >
          <Minus size={12} />
        </button>

        <span style={{
          minWidth: '1.5rem',
          textAlign: 'center',
          fontWeight: 700,
          fontSize: '0.9375rem',
          color: 'var(--text-primary)',
        }}>
          {item.quantity}
        </span>

        <button
          onClick={() => handleQuantity(1)}
          disabled={updating}
          style={{
            width: '1.75rem',
            height: '1.75rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'var(--surface-2)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)',
            cursor: 'pointer',
            color: 'var(--text-primary)',
            fontSize: '1rem',
            lineHeight: 1,
            transition: 'all var(--duration)',
          }}
          onMouseEnter={e => (e.currentTarget.style.background = 'var(--border)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'var(--surface-2)')}
        >
          <Plus size={12} />
        </button>
      </div>

      {/* Item Total */}
      <div style={{
        textAlign: 'right',
        minWidth: '4.5rem',
        flexShrink: 0,
      }} className="hide-mobile">
        <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 500, marginBottom: '0.125rem' }}>
          Subtotal
        </p>
        <p style={{
          fontWeight: 800,
          fontSize: '0.9375rem',
          color: 'var(--text-primary)',
          fontFamily: "'Plus Jakarta Sans', sans-serif",
        }}>
          ${itemTotal.toFixed(2)}
        </p>
      </div>

      {/* Remove */}
      <button
        onClick={handleRemove}
        disabled={removing}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '2rem',
          height: '2rem',
          borderRadius: 'var(--radius-sm)',
          border: 'none',
          cursor: removing ? 'not-allowed' : 'pointer',
          color: 'var(--text-muted)',
          background: 'transparent',
          transition: 'all var(--duration)',
          flexShrink: 0,
        }}
        onMouseEnter={e => {
          (e.currentTarget.style.background = 'var(--danger-light)');
          (e.currentTarget.style.color = 'var(--danger)');
        }}
        onMouseLeave={e => {
          (e.currentTarget.style.background = 'transparent');
          (e.currentTarget.style.color = 'var(--text-muted)');
        }}
      >
        {removing ? (
          <div className="spinner" style={{ width: '0.875rem', height: '0.875rem', borderTopColor: 'var(--danger)' }} />
        ) : (
          <Trash2 size={16} />
        )}
      </button>
    </div>
  );
};

export default CartItem;
