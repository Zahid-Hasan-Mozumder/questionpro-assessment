'use client';

import React, { useState, useRef, useEffect, Suspense } from 'react';
import Link from 'next/link';
import {
  ShoppingCart, User as UserIcon, LogOut, Menu, X,
  Package, ChevronDown, ShoppingBag, Search
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useRouter, useSearchParams } from 'next/navigation';

const NavbarContent = () => {
  const { user, logout } = useAuth();
  const { items } = useCart();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const profileRef = useRef<HTMLDivElement>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      router.push(`/?search=${encodeURIComponent(searchInput.trim())}`);
    } else {
      router.push('/');
    }
  };

  // Count total quantity in cart
  const cartCount = items.reduce((acc, item) => acc + item.quantity, 0);

  // Close profile dropdown on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const displayName = user
    ? `${user.firstName || ''}${user.firstName && user.lastName ? ' ' : ''}${user.lastName || ''}`.trim() || user.email?.split('@')[0] || 'User'
    : '';

  const initials = displayName
    .split(' ')
    .slice(0, 2)
    .map((w: string) => w[0])
    .join('')
    .toUpperCase() || 'U';

  return (
    <nav style={{
      background: '#fff',
      borderBottom: '1px solid var(--border)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      <div className="container">
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '4.5rem',
          gap: '1rem',
        }}>
          {/* ── Logo ── */}
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', flexShrink: 0 }}>
            <div style={{
              background: 'var(--primary)',
              borderRadius: 'var(--radius)',
              padding: '0.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <ShoppingBag size={20} color="#fff" />
            </div>
            <span style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontWeight: 800,
              fontSize: '1.25rem',
              color: 'var(--text-primary)',
              letterSpacing: '-0.02em',
            }}>
              Fresh<span style={{ color: 'var(--primary)' }}>Mart</span>
            </span>
          </Link>

          {/* ── Search Bar (Desktop) ── */}
          <div className="hide-mobile" style={{ flex: 1, maxWidth: '32rem', margin: '0 2rem' }}>
            <form onSubmit={handleSearch} style={{ position: 'relative' }}>
              <Search 
                size={18} 
                color="var(--text-muted)" 
                style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} 
              />
              <input
                type="text"
                placeholder="Search for groceries..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.625rem 1rem 0.625rem 2.75rem',
                  borderRadius: 'var(--radius-lg)',
                  border: '1.5px solid var(--border)',
                  background: 'var(--surface-2)',
                  fontSize: '0.875rem',
                  outline: 'none',
                  transition: 'all var(--duration)'
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = 'var(--primary)';
                  e.currentTarget.style.background = '#fff';
                  e.currentTarget.style.boxShadow = '0 0 0 4px rgb(30 64 175 / 0.05)';
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border)';
                  e.currentTarget.style.background = 'var(--surface-2)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              />
            </form>
          </div>

          {/* ── Desktop Right ── */}
          <div className="hide-mobile" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>

            {user ? (
              <>
                {/* Profile Dropdown */}
                <div ref={profileRef} style={{ position: 'relative' }}>
                  <button
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      background: 'var(--primary)',
                      color: '#fff',
                      padding: '0.375rem 0.875rem 0.375rem 0.375rem',
                      borderRadius: 'var(--radius-full)',
                      fontWeight: 600,
                      fontSize: '0.875rem',
                      cursor: 'pointer',
                      border: 'none',
                      transition: 'all var(--duration) var(--ease)',
                    }}
                  >
                    <div style={{
                      width: '2rem',
                      height: '2rem',
                      background: 'rgba(255,255,255,0.25)',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.75rem',
                      fontWeight: 800,
                    }}>
                      {initials}
                    </div>
                    <span style={{ maxWidth: '8rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {displayName}
                    </span>
                    <ChevronDown size={14} style={{
                      transform: isProfileOpen ? 'rotate(180deg)' : 'rotate(0)',
                      transition: 'transform 0.2s',
                    }} />
                  </button>

                  {isProfileOpen && (
                    <div
                      className="animate-slide-down"
                      style={{
                        position: 'absolute',
                        top: 'calc(100% + 0.5rem)',
                        right: 0,
                        background: '#fff',
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-lg)',
                        boxShadow: 'var(--shadow-lg)',
                        minWidth: '13rem',
                        overflow: 'hidden',
                        padding: '0.375rem',
                        zIndex: 200,
                      }}
                    >
                      {/* User info header */}
                      <div style={{
                        padding: '0.625rem 0.75rem',
                        borderBottom: '1px solid var(--border)',
                        marginBottom: '0.25rem',
                      }}>
                        <p style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-primary)' }}>{displayName}</p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user.email}</p>
                      </div>

                      <Link
                        href="/profile"
                        onClick={() => setIsProfileOpen(false)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '0.625rem',
                          padding: '0.625rem 0.75rem', borderRadius: 'var(--radius-sm)',
                          fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-primary)',
                          transition: 'background var(--duration)',
                        }}
                        onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface-2)')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                      >
                        <UserIcon size={16} /> My Profile
                      </Link>
                      <Link
                        href="/orders"
                        onClick={() => setIsProfileOpen(false)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '0.625rem',
                          padding: '0.625rem 0.75rem', borderRadius: 'var(--radius-sm)',
                          fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-primary)',
                          transition: 'background var(--duration)',
                        }}
                        onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface-2)')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                      >
                        <Package size={16} /> My Orders
                      </Link>

                      <div style={{ height: '1px', background: 'var(--border)', margin: '0.25rem 0' }} />

                      <button
                        onClick={() => { logout(); setIsProfileOpen(false); }}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '0.625rem',
                          padding: '0.625rem 0.75rem', borderRadius: 'var(--radius-sm)',
                          fontSize: '0.875rem', fontWeight: 500, color: 'var(--danger)',
                          width: '100%', textAlign: 'left', cursor: 'pointer', border: 'none',
                          background: 'transparent', transition: 'background var(--duration)',
                        }}
                        onMouseEnter={e => (e.currentTarget.style.background = 'var(--danger-light)')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                      >
                        <LogOut size={16} /> Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <Link href="/login" className="btn btn-primary">
                Sign In
              </Link>
            )}

            {/* Cart Icon */}
            <Link
              href="/cart"
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '2.5rem',
                height: '2.5rem',
                background: 'var(--surface-2)',
                borderRadius: 'var(--radius)',
                color: 'var(--text-secondary)',
                transition: 'all var(--duration) var(--ease)',
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.background = 'var(--primary-light)';
                (e.currentTarget as HTMLElement).style.color = 'var(--primary)';
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.background = 'var(--surface-2)';
                (e.currentTarget as HTMLElement).style.color = 'var(--text-secondary)';
              }}
            >
              <ShoppingCart size={20} />
              {cartCount > 0 && (
                <span style={{
                  position: 'absolute',
                  top: '-0.375rem',
                  right: '-0.375rem',
                  background: 'var(--orange)',
                  color: '#fff',
                  fontSize: '0.625rem',
                  fontWeight: 800,
                  minWidth: '1.125rem',
                  height: '1.125rem',
                  borderRadius: '9999px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '0 0.2rem',
                  border: '2px solid #fff',
                  lineHeight: 1,
                }}>
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </Link>
          </div>

          {/* ── Mobile toggle ── */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }} className="show-mobile-only">
            {/* Mobile cart icon */}
            <Link href="/cart" style={{ position: 'relative', color: 'var(--text-secondary)', padding: '0.25rem' }}>
              <ShoppingCart size={22} />
              {cartCount > 0 && (
                <span style={{
                  position: 'absolute', top: '-0.25rem', right: '-0.25rem',
                  background: 'var(--orange)', color: '#fff', fontSize: '0.6rem',
                  fontWeight: 800, width: '1rem', height: '1rem', borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  border: '1.5px solid #fff',
                }}>
                  {cartCount}
                </span>
              )}
            </Link>
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              style={{ padding: '0.25rem', color: 'var(--text-primary)', border: 'none', background: 'none', cursor: 'pointer' }}
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* ── Mobile Drawer ── */}
      {isMenuOpen && (
        <div
          className="animate-slide-down"
          style={{
            background: '#fff',
            borderTop: '1px solid var(--border)',
            padding: '1rem',
            boxShadow: 'var(--shadow-md)',
          }}
        >
          {user ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: '0.75rem',
                padding: '0.75rem', background: 'var(--surface-2)', borderRadius: 'var(--radius)',
                marginBottom: '0.5rem',
              }}>
                <div style={{
                  width: '2.25rem', height: '2.25rem', background: 'var(--primary)',
                  borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#fff', fontWeight: 800, fontSize: '0.875rem',
                }}>
                  {initials}
                </div>
                <div>
                  <p style={{ fontWeight: 700, fontSize: '0.875rem' }}>{displayName}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user.email}</p>
                </div>
              </div>
              {[
                { href: '/profile', label: 'My Profile', icon: UserIcon },
                { href: '/orders', label: 'My Orders', icon: Package },
              ].map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setIsMenuOpen(false)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '0.75rem',
                    padding: '0.75rem', borderRadius: 'var(--radius)',
                    fontWeight: 500, color: 'var(--text-primary)',
                    transition: 'background var(--duration)',
                  }}
                >
                  <Icon size={18} color="var(--primary)" /> {label}
                </Link>
              ))}
              <button
                onClick={() => { logout(); setIsMenuOpen(false); }}
                style={{
                  display: 'flex', alignItems: 'center', gap: '0.75rem',
                  padding: '0.75rem', borderRadius: 'var(--radius)',
                  fontWeight: 600, color: 'var(--danger)', border: 'none',
                  background: 'transparent', cursor: 'pointer', width: '100%',
                  marginTop: '0.25rem',
                }}
              >
                <LogOut size={18} /> Sign Out
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <Link
                href="/login"
                onClick={() => setIsMenuOpen(false)}
                className="btn btn-primary btn-lg"
                style={{ width: '100%' }}
              >
                Sign In
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

const Navbar = () => {
  return (
    <Suspense fallback={
      <nav style={{ background: '#fff', borderBottom: '1px solid var(--border)', height: '4.5rem' }} />
    }>
      <NavbarContent />
    </Suspense>
  );
};

export default Navbar;
