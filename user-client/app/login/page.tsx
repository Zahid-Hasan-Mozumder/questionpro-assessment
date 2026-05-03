'use client';

import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/context/AuthContext';
import { Mail, Lock, User, ArrowRight, Eye, EyeOff, ShoppingBag } from 'lucide-react';

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const { login, register, loading } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    try {
      if (isLogin) {
        await login({ email: formData.email, password: formData.password });
      } else {
        await register({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          password: formData.password,
        });
        setSuccessMsg('Account created! Please sign in.');
        setIsLogin(true);
        setFormData(f => ({ ...f, firstName: '', lastName: '', password: '' }));
      }
    } catch (err: any) {
      const msg = err.response?.data?.message;
      setError(Array.isArray(msg) ? msg.join('. ') : msg || 'Authentication failed. Please try again.');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <main style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />

      <div style={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        padding: '3rem 1rem 4rem',
        minHeight: 'calc(100vh - 4.5rem)',
      }}>
        <div style={{
          width: '100%',
          maxWidth: '26rem',
          background: '#fff',
          borderRadius: 'var(--radius-2xl)',
          border: '1px solid var(--border)',
          boxShadow: 'var(--shadow-lg)',
          overflow: 'hidden',
          animationName: 'scaleIn',
          animationDuration: '0.4s',
          animationFillMode: 'forwards',
        }}>
          {/* Header brand */}
          <div style={{
            background: 'linear-gradient(135deg, var(--primary) 0%, #1e3a8a 100%)',
            padding: '2rem',
            textAlign: 'center',
          }}>
            <div style={{
              width: '3.5rem',
              height: '3.5rem',
              background: 'rgba(255,255,255,0.15)',
              borderRadius: 'var(--radius-lg)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1rem',
              backdropFilter: 'blur(8px)',
            }}>
              <ShoppingBag size={28} color="#fff" />
            </div>
            <h1 style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontWeight: 800,
              fontSize: '1.625rem',
              color: '#fff',
              marginBottom: '0.25rem',
            }}>
              {isLogin ? 'Welcome back' : 'Create account'}
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.875rem' }}>
              {isLogin ? 'Sign in to your FreshMart account' : 'Join FreshMart and start shopping'}
            </p>
          </div>

          {/* Tab switcher */}
          <div style={{ display: 'flex', borderBottom: '1px solid var(--border)' }}>
            {['Login', 'Register'].map((tab, i) => {
              const active = (i === 0) === isLogin;
              return (
                <button
                  key={tab}
                  onClick={() => { setIsLogin(i === 0); setError(null); setSuccessMsg(null); }}
                  style={{
                    flex: 1,
                    padding: '0.875rem',
                    fontWeight: 700,
                    fontSize: '0.875rem',
                    background: active ? '#fff' : 'var(--surface-2)',
                    color: active ? 'var(--primary)' : 'var(--text-muted)',
                    border: 'none',
                    cursor: 'pointer',
                    borderBottom: active ? '2px solid var(--primary)' : '2px solid transparent',
                    transition: 'all var(--duration)',
                    marginBottom: '-1px',
                  }}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          {/* Form */}
          <div style={{ padding: '1.75rem' }}>
            {/* Alerts */}
            {successMsg && (
              <div className="alert alert-success animate-fade-in" style={{ marginBottom: '1rem' }}>
                ✓ {successMsg}
              </div>
            )}
            {error && (
              <div className="alert alert-danger animate-fade-in" style={{ marginBottom: '1rem' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {/* Register-only fields */}
              {!isLogin && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                    <label style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                      First Name
                    </label>
                    <div style={{ position: 'relative' }}>
                      <User size={16} style={{
                        position: 'absolute', left: '0.875rem', top: '50%',
                        transform: 'translateY(-50%)', color: 'var(--text-muted)',
                      }} />
                      <input
                        type="text"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleChange}
                        placeholder="John"
                        className="input input-icon-left"
                        style={{ paddingLeft: '2.5rem', fontSize: '0.875rem' }}
                      />
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                    <label style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                      Last Name <span style={{ color: 'var(--danger)' }}>*</span>
                    </label>
                    <div style={{ position: 'relative' }}>
                      <User size={16} style={{
                        position: 'absolute', left: '0.875rem', top: '50%',
                        transform: 'translateY(-50%)', color: 'var(--text-muted)',
                      }} />
                      <input
                        type="text"
                        name="lastName"
                        required={!isLogin}
                        value={formData.lastName}
                        onChange={handleChange}
                        placeholder="Doe"
                        className="input input-icon-left"
                        style={{ paddingLeft: '2.5rem', fontSize: '0.875rem' }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Email */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                <label style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                  Email Address <span style={{ color: 'var(--danger)' }}>*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail size={16} style={{
                    position: 'absolute', left: '0.875rem', top: '50%',
                    transform: 'translateY(-50%)', color: 'var(--text-muted)',
                  }} />
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@example.com"
                    className="input input-icon-left"
                    style={{ paddingLeft: '2.5rem' }}
                  />
                </div>
              </div>

              {/* Password */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                <label style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                  Password <span style={{ color: 'var(--danger)' }}>*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <Lock size={16} style={{
                    position: 'absolute', left: '0.875rem', top: '50%',
                    transform: 'translateY(-50%)', color: 'var(--text-muted)',
                  }} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    required
                    minLength={6}
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="input input-icon-left"
                    style={{ paddingLeft: '2.5rem', paddingRight: '2.75rem' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute', right: '0.875rem', top: '50%',
                      transform: 'translateY(-50%)', color: 'var(--text-muted)',
                      background: 'none', border: 'none', cursor: 'pointer', padding: '0',
                      display: 'flex',
                    }}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary btn-lg"
                style={{ width: '100%', marginTop: '0.25rem', justifyContent: 'center' }}
              >
                {loading ? (
                  <div className="spinner" style={{ borderTopColor: '#fff' }} />
                ) : (
                  <>
                    {isLogin ? 'Sign In' : 'Create Account'}
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>

            <p style={{
              textAlign: 'center',
              marginTop: '1.25rem',
              fontSize: '0.8125rem',
              color: 'var(--text-muted)',
            }}>
              {isLogin ? "Don't have an account? " : 'Already have an account? '}
              <button
                onClick={() => { setIsLogin(!isLogin); setError(null); setSuccessMsg(null); }}
                style={{
                  color: 'var(--primary)',
                  fontWeight: 700,
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '0.8125rem',
                }}
              >
                {isLogin ? 'Register' : 'Sign In'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
