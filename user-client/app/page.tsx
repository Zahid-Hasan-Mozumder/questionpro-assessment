'use client';

import React, { useEffect, useState, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import GroceryCard from '@/components/GroceryCard';
import { groceryService } from '@/api/grocery.service';
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight, Leaf, Apple, ShoppingBag, Milk, Cookie, Coffee, Zap } from 'lucide-react';
import { GroceryItem, QueryGroceryParams } from '@/types/grocery';

const CATEGORIES = [
  { label: 'All', icon: ShoppingBag },
  { label: 'Fruits', icon: Apple },
  { label: 'Vegetables', icon: Leaf },
  { label: 'Dairy', icon: Milk },
  { label: 'Bakery', icon: Cookie },
  { label: 'Beverages', icon: Coffee },
  { label: 'Snacks', icon: Zap },
];

const HERO_SLIDES = [
  {
    bg: 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 50%, #0f2460 100%)',
    badge: '🛒 Fresh Arrivals',
    title: 'Farm Fresh\nGroceries',
    subtitle: 'Delivered to your door in hours. No preservatives, just pure quality.',
    cta: 'Shop Now',
    accent: '#60a5fa',
  },
  {
    bg: 'linear-gradient(135deg, #f97316 0%, #ea580c 50%, #c2410c 100%)',
    badge: '🎉 Special Deals',
    title: 'Up to 40%\nOff Today',
    subtitle: 'Limited time offers on seasonal produce and household essentials.',
    cta: 'View Deals',
    accent: '#fdba74',
  },
  {
    bg: 'linear-gradient(135deg, #16a34a 0%, #15803d 50%, #166534 100%)',
    badge: '🌿 Organic Range',
    title: 'Certified\nOrganic',
    subtitle: 'Our organic collection is sourced from trusted local farmers.',
    cta: 'Explore Organic',
    accent: '#86efac',
  },
];

function HomeContent() {
  const [groceries, setGroceries] = useState<GroceryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 12, totalPages: 1 });
  const [heroSlide, setHeroSlide] = useState(0);
  const [activeCategory, setActiveCategory] = useState('All');
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get('search') || '';

  const [filters, setFilters] = useState<QueryGroceryParams>({
    search: initialSearch,
    minPrice: 0,
    maxPrice: 1000,
    page: 1,
    limit: 12,
  });

  const [searchInput, setSearchInput] = useState(initialSearch);

  // Sync search input when filters change or vice versa
  useEffect(() => {
    const s = searchParams.get('search') || '';
    setFilters(f => ({ ...f, search: s, page: 1 }));
    setSearchInput(s);
  }, [searchParams]);

  const fetchGroceries = useCallback(async (params: QueryGroceryParams) => {
    setLoading(true);
    setError(null);
    try {
      const data = await groceryService.getAll(params);
      setGroceries(data.items || []);
      setMeta(data.meta);
    } catch {
      setError('Failed to load groceries. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGroceries(filters);
  }, [filters, fetchGroceries]);

  // Hero auto-rotate
  useEffect(() => {
    const t = setInterval(() => setHeroSlide(s => (s + 1) % HERO_SLIDES.length), 5000);
    return () => clearInterval(t);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setFilters(f => ({ ...f, search: searchInput, page: 1 }));
  };

  const handlePriceChange = (field: 'minPrice' | 'maxPrice', value: number) => {
    setFilters(f => ({ ...f, [field]: value, page: 1 }));
  };

  const handlePageChange = (page: number) => {
    setFilters(f => ({ ...f, page }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const slide = HERO_SLIDES[heroSlide];

  return (
    <main style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />

      {/* ─── Hero Banner ─── */}
      <section style={{
        background: slide.bg,
        padding: '3.5rem 0',
        position: 'relative',
        overflow: 'hidden',
        transition: 'background 0.6s ease',
      }}>
        {/* Decorative circles */}
        <div style={{
          position: 'absolute', top: '-5rem', right: '-5rem',
          width: '22rem', height: '22rem',
          background: 'rgba(255,255,255,0.06)',
          borderRadius: '50%',
        }} />
        <div style={{
          position: 'absolute', bottom: '-6rem', left: '20%',
          width: '18rem', height: '18rem',
          background: 'rgba(255,255,255,0.04)',
          borderRadius: '50%',
        }} />

        <div className="container" style={{ position: 'relative' }}>
          <div style={{ maxWidth: '40rem' }}>
            <span style={{
              display: 'inline-block',
              background: 'rgba(255,255,255,0.2)',
              color: '#fff',
              padding: '0.25rem 0.875rem',
              borderRadius: '9999px',
              fontSize: '0.8125rem',
              fontWeight: 600,
              marginBottom: '1rem',
              backdropFilter: 'blur(8px)',
            }}>
              {slide.badge}
            </span>
            <h1 style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontWeight: 800,
              fontSize: 'clamp(2rem, 5vw, 3.25rem)',
              color: '#fff',
              lineHeight: 1.15,
              marginBottom: '1rem',
              whiteSpace: 'pre-line',
            }}>
              {slide.title}
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '1rem', lineHeight: 1.6, maxWidth: '30rem', marginBottom: '2rem' }}>
              {slide.subtitle}
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <button
                className="btn"
                style={{
                  background: '#fff',
                  color: 'var(--primary)',
                  padding: '0.75rem 2rem',
                  fontSize: '0.9375rem',
                  fontWeight: 700,
                  borderRadius: 'var(--radius-full)',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                }}
                onClick={() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })}
              >
                {slide.cta}
              </button>
            </div>
          </div>

          {/* Slide dots */}
          <div style={{
            position: 'absolute',
            bottom: 0,
            right: '1.5rem',
            display: 'flex',
            gap: '0.375rem',
          }}>
            {HERO_SLIDES.map((_, i) => (
              <button
                key={i}
                onClick={() => setHeroSlide(i)}
                style={{
                  width: i === heroSlide ? '1.5rem' : '0.5rem',
                  height: '0.5rem',
                  background: i === heroSlide ? '#fff' : 'rgba(255,255,255,0.4)',
                  borderRadius: '9999px',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                  padding: 0,
                }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ─── Search Bar ─── */}
      <section style={{ background: '#fff', padding: '1.5rem 0', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0', maxWidth: '56rem', margin: '0 auto' }}>
            <div style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              background: 'var(--surface-2)',
              border: '1.5px solid var(--border)',
              borderRight: 'none',
              borderRadius: 'var(--radius) 0 0 var(--radius)',
              padding: '0 1rem',
              gap: '0.625rem',
            }}>
              <Search size={18} color="var(--text-muted)" strokeWidth={2} />
              <input
                type="text"
                placeholder="Search products..."
                value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
                style={{
                  flex: 1,
                  border: 'none',
                  background: 'transparent',
                  outline: 'none',
                  fontSize: '0.9375rem',
                  color: 'var(--text-primary)',
                  padding: '0.75rem 0',
                }}
              />
            </div>
            <button
              type="submit"
              style={{
                background: 'var(--primary)',
                color: '#fff',
                border: 'none',
                padding: '0 1.75rem',
                borderRadius: '0 var(--radius) var(--radius) 0',
                fontWeight: 700,
                fontSize: '0.9375rem',
                cursor: 'pointer',
                transition: 'background var(--duration)',
                whiteSpace: 'nowrap',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--primary-hover)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'var(--primary)')}
            >
              Search
            </button>
          </form>
        </div>
      </section>

      {/* ─── Category Pills ─── */}
      <section style={{ background: '#fff', padding: '1rem 0 0', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '1rem' }} className="no-scrollbar">
            {CATEGORIES.map(({ label, icon: Icon }) => {
              const isActive = activeCategory === label;
              return (
                <button
                  key={label}
                  onClick={() => {
                    setActiveCategory(label);
                    const s = label === 'All' ? '' : label;
                    setSearchInput(s);
                    setFilters(f => ({ ...f, search: s, page: 1 }));
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.375rem',
                    padding: '0.5rem 1rem',
                    borderRadius: 'var(--radius-full)',
                    fontWeight: 600,
                    fontSize: '0.8125rem',
                    whiteSpace: 'nowrap',
                    border: `1.5px solid ${isActive ? 'var(--primary)' : 'var(--border)'}`,
                    background: isActive ? 'var(--primary)' : 'transparent',
                    color: isActive ? '#fff' : 'var(--text-secondary)',
                    cursor: 'pointer',
                    transition: 'all var(--duration)',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={14} />
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── Main Content ─── */}
      <section id="products" className="section-sm">
        <div className="container">
          <div className="landing-layout" style={{
            display: 'grid',
            gridTemplateColumns: '15rem 1fr',
            gap: '2rem',
            alignItems: 'start',
          }}>

            {/* ── Filter Sidebar ── */}
            <aside style={{
              background: '#fff',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-xl)',
              overflow: 'hidden',
              position: 'sticky',
              top: '5.5rem',
            }} className="hide-mobile">
              <div style={{
                padding: '1rem 1.25rem',
                borderBottom: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
              }}>
                <SlidersHorizontal size={16} color="var(--primary)" />
                <h3 style={{
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  fontWeight: 700,
                  fontSize: '0.9375rem',
                  color: 'var(--text-primary)',
                }}>
                  Filters
                </h3>
              </div>

              <div style={{ padding: '1.25rem' }}>
                <p style={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: 'var(--text-muted)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  marginBottom: '1rem',
                }}>
                  Price Range
                </p>

                {/* Min Price */}
                <div style={{ marginBottom: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.375rem' }}>
                    <label style={{ fontSize: '0.8125rem', fontWeight: 500, color: 'var(--text-secondary)' }}>Min Price</label>
                    <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--primary)' }}>
                      ${filters.minPrice}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={500}
                    step={5}
                    value={filters.minPrice}
                    onChange={e => handlePriceChange('minPrice', Number(e.target.value))}
                    style={{ width: '100%', accentColor: 'var(--primary)', cursor: 'pointer' }}
                  />
                </div>

                {/* Max Price */}
                <div style={{ marginBottom: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.375rem' }}>
                    <label style={{ fontSize: '0.8125rem', fontWeight: 500, color: 'var(--text-secondary)' }}>Max Price</label>
                    <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--primary)' }}>
                      ${filters.maxPrice}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1000}
                    step={10}
                    value={filters.maxPrice}
                    onChange={e => handlePriceChange('maxPrice', Number(e.target.value))}
                    style={{ width: '100%', accentColor: 'var(--primary)', cursor: 'pointer' }}
                  />
                </div>

                <button
                  onClick={() => fetchGroceries(filters)}
                  className="btn btn-primary"
                  style={{ width: '100%', borderRadius: 'var(--radius)' }}
                >
                  Apply Filters
                </button>

                <button
                  onClick={() => {
                    setFilters({ search: '', minPrice: 0, maxPrice: 1000, page: 1, limit: 12 });
                    setSearchInput('');
                  }}
                  style={{
                    width: '100%',
                    marginTop: '0.625rem',
                    padding: '0.5rem',
                    fontSize: '0.8125rem',
                    fontWeight: 500,
                    color: 'var(--text-secondary)',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    textDecoration: 'underline',
                  }}
                >
                  Reset Filters
                </button>
              </div>
            </aside>

            {/* ── Product Grid ── */}
            <div className="filter-sidebar-complement">
              {/* Result header */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '1.25rem',
                flexWrap: 'wrap',
                gap: '0.5rem',
              }}>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                  {loading ? 'Loading...' : `Showing ${groceries.length} of ${meta.total} products`}
                </p>
              </div>

              {/* Loading skeletons */}
              {loading ? (
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                  gap: '1rem',
                }}>
                  {Array.from({ length: 12 }).map((_, i) => (
                    <div key={i} className="skeleton" style={{ height: '22rem', borderRadius: 'var(--radius-xl)' }} />
                  ))}
                </div>
              ) : error ? (
                <div className="empty-state card card-shadow" style={{ padding: '4rem' }}>
                  <div className="empty-state-icon">
                    <ShoppingBag size={32} />
                  </div>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    Something went wrong
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{error}</p>
                  <button className="btn btn-primary" onClick={() => fetchGroceries(filters)}>
                    Try Again
                  </button>
                </div>
              ) : groceries.length === 0 ? (
                <div className="empty-state card card-shadow">
                  <div className="empty-state-icon">
                    <Search size={32} />
                  </div>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>No products found</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                    Try adjusting your search or filters.
                  </p>
                  <button
                    className="btn btn-primary"
                    onClick={() => {
                      setFilters({ search: '', minPrice: 0, maxPrice: 1000, page: 1, limit: 12 });
                      setSearchInput('');
                    }}
                  >
                    Clear Filters
                  </button>
                </div>
              ) : (
                <>
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                    gap: '1rem',
                  }}>
                    {groceries.map((item, i) => (
                      <div
                        key={item.id}
                        className="animate-fade-in"
                        style={{ animationDelay: `${i * 40}ms` }}
                      >
                        <GroceryCard item={item} />
                      </div>
                    ))}
                  </div>

                  {/* Pagination */}
                  {meta.totalPages > 1 && (
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem',
                      marginTop: '2.5rem',
                      flexWrap: 'wrap',
                    }}>
                      <button
                        onClick={() => handlePageChange(meta.page - 1)}
                        disabled={meta.page <= 1}
                        className="btn btn-ghost btn-sm"
                        style={{ borderRadius: 'var(--radius)', padding: '0.5rem 0.75rem' }}
                      >
                        <ChevronLeft size={16} />
                      </button>

                      {Array.from({ length: meta.totalPages }).map((_, i) => {
                        const page = i + 1;
                        const isActive = page === meta.page;
                        const isNear = Math.abs(page - meta.page) <= 1 || page === 1 || page === meta.totalPages;
                        if (!isNear) return page === 2 || page === meta.totalPages - 1
                          ? <span key={page} style={{ color: 'var(--text-muted)', padding: '0 0.25rem' }}>…</span>
                          : null;
                        return (
                          <button
                            key={page}
                            onClick={() => handlePageChange(page)}
                            style={{
                              width: '2.25rem',
                              height: '2.25rem',
                              borderRadius: 'var(--radius)',
                              border: 'none',
                              cursor: 'pointer',
                              fontWeight: isActive ? 700 : 500,
                              fontSize: '0.875rem',
                              background: isActive ? 'var(--primary)' : 'transparent',
                              color: isActive ? '#fff' : 'var(--text-secondary)',
                              transition: 'all var(--duration)',
                            }}
                            onMouseEnter={e => { if (!isActive) (e.currentTarget.style.background = 'var(--surface-2)'); }}
                            onMouseLeave={e => { if (!isActive) (e.currentTarget.style.background = 'transparent'); }}
                          >
                            {page}
                          </button>
                        );
                      })}

                      <button
                        onClick={() => handlePageChange(meta.page + 1)}
                        disabled={meta.page >= meta.totalPages}
                        className="btn btn-ghost btn-sm"
                        style={{ borderRadius: 'var(--radius)', padding: '0.5rem 0.75rem' }}
                      >
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function Home() {
  return (
    <Suspense fallback={
      <main style={{ minHeight: '100vh', background: 'var(--bg)' }}>
        <Navbar />
        <div style={{ height: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="spinner" />
        </div>
      </main>
    }>
      <HomeContent />
    </Suspense>
  );
}
