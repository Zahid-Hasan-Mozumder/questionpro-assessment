'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { groceryService } from '@/api/grocery.service';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { 
  ArrowLeft, ShoppingCart, ShieldCheck, Truck, 
  RefreshCw, Star, ShoppingBag, Plus, Minus, Check
} from 'lucide-react';
import { GroceryItem } from '@/types/grocery';
import Link from 'next/link';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const { addItem } = useCart();
  
  const [item, setItem] = useState<GroceryItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    const fetchItem = async () => {
      try {
        const data = await groceryService.getOne(id as string);
        setItem(data);
      } catch (err) {
        setError('Product not found or failed to load.');
      } finally {
        setLoading(false);
      }
    };
    fetchItem();
  }, [id]);

  const handleQuantityChange = (delta: number) => {
    setQuantity(prev => Math.max(1, Math.min(prev + delta, item?.inventory || 99)));
  };

  const handleAddToCart = async () => {
    if (!user) {
      router.push('/login');
      return;
    }
    if (!item) return;

    setAdding(true);
    try {
      await addItem(item.id, quantity);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } catch (err) {
      console.error('Failed to add to cart', err);
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <main style={{ minHeight: '100vh', background: 'var(--bg)' }}>
        <Navbar />
        <div className="container" style={{ padding: '2rem 1.5rem' }}>
          <div className="skeleton" style={{ width: '10rem', height: '2rem', marginBottom: '2rem' }} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem' }}>
            <div className="skeleton" style={{ aspectRatio: '1/1', borderRadius: 'var(--radius-2xl)' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="skeleton" style={{ height: '3rem', width: '80%' }} />
              <div className="skeleton" style={{ height: '1.5rem', width: '40%' }} />
              <div className="skeleton" style={{ height: '5rem', width: '100%', marginTop: '2rem' }} />
              <div className="skeleton" style={{ height: '3.5rem', width: '60%', marginTop: '2rem' }} />
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (error || !item) {
    return (
      <main style={{ minHeight: '100vh', background: 'var(--bg)' }}>
        <Navbar />
        <div className="empty-state container">
          <ShoppingBag size={64} color="var(--text-muted)" />
          <h2>Product Not Found</h2>
          <p>{error || 'The product you are looking for does not exist.'}</p>
          <Link href="/" className="btn btn-primary">Back to Shop</Link>
        </div>
      </main>
    );
  }

  const hasImage = item.description && (
    item.description.startsWith('http') ||
    item.description.startsWith('/')
  );

  return (
    <main style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />

      <div className="container" style={{ padding: '2rem 1.5rem' }}>
        {/* Back Button */}
        <button 
          onClick={() => router.back()}
          style={{ 
            display: 'flex', alignItems: 'center', gap: '0.5rem', 
            fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)',
            marginBottom: '2rem', border: 'none', background: 'none', cursor: 'pointer'
          }}
        >
          <ArrowLeft size={16} /> Back to Products
        </button>

        <div className="landing-layout" style={{ 
          display: 'grid', 
          gridTemplateColumns: '1fr 1fr', 
          gap: '4rem',
          alignItems: 'start'
        }}>
          
          {/* Left: Product Image */}
          <div style={{ 
            background: '#fff', 
            borderRadius: 'var(--radius-2xl)', 
            border: '1px solid var(--border)',
            padding: '2rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            aspectRatio: '1/1',
            boxShadow: 'var(--shadow-sm)',
            position: 'relative'
          }}>
            {item.inventory <= 10 && item.inventory > 0 && (
              <span className="badge badge-warning" style={{ position: 'absolute', top: '1.5rem', right: '1.5rem' }}>
                Only {item.inventory} left
              </span>
            )}
            {item.inventory === 0 && (
              <span className="badge badge-danger" style={{ position: 'absolute', top: '1.5rem', right: '1.5rem' }}>
                Out of Stock
              </span>
            )}

            {hasImage ? (
              <img 
                src={item.description!} 
                alt={item.name} 
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />
            ) : (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                <ShoppingBag size={120} strokeWidth={1} />
                <p style={{ marginTop: '1rem', fontWeight: 500 }}>No Image Available</p>
              </div>
            )}
          </div>

          {/* Right: Product Details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <span className="badge badge-primary">Best Seller</span>
                <div style={{ display: 'flex', color: '#fbbf24' }}>
                  <Star size={14} fill="currentColor" />
                  <Star size={14} fill="currentColor" />
                  <Star size={14} fill="currentColor" />
                  <Star size={14} fill="currentColor" />
                  <Star size={14} fill="currentColor" />
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>(4.8 / 5)</span>
              </div>
              <h1 style={{ 
                fontFamily: "'Plus Jakarta Sans', sans-serif", 
                fontSize: '2.5rem', 
                fontWeight: 800,
                color: 'var(--text-primary)',
                lineHeight: 1.1,
                marginBottom: '0.5rem'
              }}>
                {item.name}
              </h1>
              <p style={{ fontSize: '1.125rem', color: 'var(--text-secondary)' }}>
                Fresh grocery item from our premium selection.
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: '1rem' }}>
              <span style={{ 
                fontSize: '2.25rem', 
                fontWeight: 800, 
                color: 'var(--primary)',
                fontFamily: "'Plus Jakarta Sans', sans-serif"
              }}>
                ${Number(item.price).toFixed(2)}
              </span>
              <span style={{ 
                fontSize: '1.25rem', 
                color: 'var(--text-muted)', 
                textDecoration: 'line-through',
                fontWeight: 500
              }}>
                ${(Number(item.price) * 1.2).toFixed(2)}
              </span>
            </div>

            <div className="divider" />

            {/* Description (Real description if not an image URL) */}
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem' }}>Description</h3>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                {hasImage ? "This product is part of our fresh grocery collection. We ensure the highest quality and freshness for every item delivered to your doorstep." : item.description}
              </p>
            </div>

            {/* Quantity and Add to Cart */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'center', marginTop: '1rem' }}>
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '1rem', 
                background: 'var(--surface-2)', 
                padding: '0.5rem', 
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border)'
              }}>
                <button 
                  onClick={() => handleQuantityChange(-1)}
                  disabled={quantity <= 1}
                  className="btn-ghost"
                  style={{ width: '2.5rem', height: '2.5rem', borderRadius: 'var(--radius)', padding: 0 }}
                >
                  <Minus size={18} />
                </button>
                <span style={{ fontSize: '1.125rem', fontWeight: 800, minWidth: '2rem', textAlign: 'center' }}>
                  {quantity}
                </span>
                <button 
                  onClick={() => handleQuantityChange(1)}
                  disabled={quantity >= item.inventory}
                  className="btn-ghost"
                  style={{ width: '2.5rem', height: '2.5rem', borderRadius: 'var(--radius)', padding: 0 }}
                >
                  <Plus size={18} />
                </button>
              </div>

              <button 
                onClick={handleAddToCart}
                disabled={adding || item.inventory === 0}
                className={`btn btn-primary btn-lg`}
                style={{ 
                  flex: 1, 
                  minWidth: '15rem', 
                  height: '3.75rem', 
                  fontSize: '1.125rem',
                  background: added ? 'var(--success)' : 'var(--primary)',
                  boxShadow: added ? '0 10px 25px -5px rgb(22 163 74 / 0.3)' : 'var(--shadow-primary)'
                }}
              >
                {adding ? (
                  <div className="spinner" style={{ borderTopColor: '#fff' }} />
                ) : added ? (
                  <>
                    <Check size={20} />
                    Added to Cart
                  </>
                ) : (
                  <>
                    <ShoppingCart size={20} />
                    Add to Cart — ${(Number(item.price) * quantity).toFixed(2)}
                  </>
                )}
              </button>
            </div>

            {/* Features/Trust Badges */}
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', 
              gap: '1rem',
              marginTop: '1.5rem'
            }}>
              {[
                { icon: ShieldCheck, text: 'Quality Guarantee' },
                { icon: Truck, text: 'Fast Delivery' },
                { icon: RefreshCw, text: 'Easy Returns' },
              ].map((feature, i) => (
                <div key={i} style={{ 
                  display: 'flex', alignItems: 'center', gap: '0.625rem',
                  padding: '0.75rem', background: 'var(--surface-2)', borderRadius: 'var(--radius)',
                  fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)'
                }}>
                  <feature.icon size={16} color="var(--primary)" />
                  {feature.text}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      
      {/* Styles for responsive behavior */}
      <style>{`
        @media (max-width: 900px) {
          .landing-layout { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </main>
  );
}
