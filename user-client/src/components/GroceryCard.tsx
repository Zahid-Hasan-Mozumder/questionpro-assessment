'use client';

import React, { useState } from 'react';
import { ShoppingCart, ShoppingBag, Star } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { GroceryItem } from '@/types/grocery';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface GroceryCardProps {
  item: GroceryItem;
}

const GroceryCard: React.FC<GroceryCardProps> = ({ item }) => {
  const { user } = useAuth();
  const { addItem } = useCart();
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      router.push('/login');
      return;
    }

    setAdding(true);
    try {
      await addItem(item.id, 1);
      setAdded(true);
      setTimeout(() => setAdded(false), 1800);
    } catch (error: any) {
      console.error('Failed to add to cart', error);
    } finally {
      setAdding(false);
    }
  };

  // Check if description is an image URL
  const hasImage = item.description && (
    item.description.startsWith('http') ||
    item.description.startsWith('/')
  );

  const isOutOfStock = item.inventory === 0;

  return (
    <div
      className="card card-shadow card-hover"
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        position: 'relative',
        overflow: 'visible',
      }}
    >
      {/* Best Seller Badge */}
      <div style={{
        position: 'absolute',
        top: '0.75rem',
        left: '0.75rem',
        zIndex: 10,
      }}>
        <span className="badge badge-primary" style={{ fontSize: '0.65rem' }}>
          <Star size={9} fill="currentColor" />
          Best Seller
        </span>
      </div>

      {/* Out of stock overlay */}
      {isOutOfStock && (
        <div style={{
          position: 'absolute',
          top: '0.75rem',
          right: '0.75rem',
          zIndex: 10,
        }}>
          <span className="badge badge-danger">Out of Stock</span>
        </div>
      )}

      {/* Product Image */}
      <Link 
        href={`/product/${item.id}`}
        style={{
          margin: '0.5rem',
          borderRadius: 'var(--radius-lg)',
          background: 'var(--surface-2)',
          aspectRatio: '4/3',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
        }}
      >
        {hasImage ? (
          <img
            src={item.description!}
            alt={item.name}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              padding: '1rem',
              transition: 'transform 0.4s var(--ease)',
            }}
            onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.05)')}
            onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
          />
        ) : (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.5rem',
            color: 'var(--text-muted)',
          }}>
            <ShoppingBag size={40} strokeWidth={1.5} />
            <span style={{ fontSize: '0.7rem', fontWeight: 500 }}>No Image</span>
          </div>
        )}
      </Link>

      {/* Details */}
      <div style={{
        padding: '0.75rem 1rem 1rem',
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        gap: '0.375rem',
      }}>
        <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 500 }}>
          Grocery & Essentials
        </p>
        <Link href={`/product/${item.id}`}>
          <h3 style={{
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontWeight: 700,
            fontSize: '0.9rem',
            color: 'var(--text-primary)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            lineHeight: 1.3,
            cursor: 'pointer',
          }}>
            {item.name}
          </h3>
        </Link>

        <p style={{
          fontWeight: 800,
          fontSize: '1.0625rem',
          color: 'var(--text-primary)',
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          marginTop: '0.125rem',
        }}>
          ${Number(item.price).toFixed(2)}
        </p>

        {item.inventory > 0 && item.inventory <= 10 && (
          <p style={{ fontSize: '0.7rem', color: 'var(--warning)', fontWeight: 600 }}>
            Only {item.inventory} left in stock
          </p>
        )}

        {/* Actions */}
        <div style={{
          display: 'flex',
          gap: '0.5rem',
          marginTop: 'auto',
          paddingTop: '0.625rem',
        }}>
          <Link
            href={`/product/${item.id}`}
            className="btn btn-outline"
            style={{
              flex: 1,
              padding: '0.5rem 0.75rem',
              fontSize: '0.8125rem',
              borderRadius: 'var(--radius)',
              pointerEvents: isOutOfStock ? 'none' : 'auto',
              opacity: isOutOfStock ? 0.5 : 1,
            }}
          >
            View Details
          </Link>
          <button
            onClick={handleAddToCart}
            disabled={adding || isOutOfStock}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '2.375rem',
              height: '2.375rem',
              background: added ? 'var(--success)' : isOutOfStock ? 'var(--surface-2)' : 'var(--primary)',
              color: isOutOfStock ? 'var(--text-muted)' : '#fff',
              borderRadius: 'var(--radius)',
              border: 'none',
              cursor: isOutOfStock ? 'not-allowed' : 'pointer',
              transition: 'all var(--duration) var(--ease)',
              flexShrink: 0,
              boxShadow: isOutOfStock ? 'none' : added ? '0 4px 12px rgb(22 163 74 / 0.3)' : 'var(--shadow-primary)',
            }}
          >
            {adding ? (
              <div className="spinner" style={{ width: '0.875rem', height: '0.875rem', borderTopColor: '#fff' }} />
            ) : (
              <ShoppingCart size={16} />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default GroceryCard;
