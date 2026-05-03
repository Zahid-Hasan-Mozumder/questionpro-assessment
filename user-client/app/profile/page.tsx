'use client';

import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/context/AuthContext';
import { authService } from '@/api/auth.service';
import {
  User, Mail, Shield, ShoppingBag, LogOut,
  Lock, Eye, EyeOff, Check, AlertCircle, ChevronRight,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function ProfilePage() {
  const { user, logout, loading: authLoading, refreshUser } = useAuth();
  const router = useRouter();
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  // Auth loading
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

  // Not authenticated
  if (!user) {
    return (
      <main style={{ minHeight: '100vh', background: 'var(--bg)' }}>
        <Navbar />
        <div className="empty-state" style={{ marginTop: '4rem' }}>
          <div className="empty-state-icon" style={{ width: '5rem', height: '5rem' }}>
            <User size={32} />
          </div>
          <h2 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700, fontSize: '1.25rem' }}>
            Authentication Required
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Please sign in to view your profile.
          </p>
          <Link href="/login" className="btn btn-primary">Sign In</Link>
        </div>
      </main>
    );
  }

  const displayName = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email?.split('@')[0] || 'User';
  const initials = displayName.split(' ').slice(0, 2).map((w: string) => w[0]).join('').toUpperCase() || 'U';

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setStatus({ type: 'error', message: 'New passwords do not match.' });
      return;
    }
    if (passwordData.newPassword.length < 6) {
      setStatus({ type: 'error', message: 'New password must be at least 6 characters.' });
      return;
    }

    setIsUpdating(true);
    try {
      await authService.changePassword({
        oldPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      setStatus({ type: 'success', message: 'Password updated successfully!' });
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err: any) {
      const msg = err.response?.data?.message;
      setStatus({ type: 'error', message: Array.isArray(msg) ? msg.join('. ') : msg || 'Failed to update password.' });
    } finally {
      setIsUpdating(false);
    }
  };

  const NavItem = ({ href, icon: Icon, label, danger }: { href?: string; icon: any; label: string; danger?: boolean; onClick?: () => void }) => {
    const style = {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '0.75rem 1rem', borderRadius: 'var(--radius)', cursor: 'pointer',
      fontWeight: 500, fontSize: '0.875rem', border: 'none', width: '100%',
      transition: 'background var(--duration)',
      color: danger ? 'var(--danger)' : 'var(--text-primary)',
      background: 'transparent',
      textDecoration: 'none',
    } as React.CSSProperties;

    const inner = (
      <>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
          <Icon size={16} color={danger ? 'var(--danger)' : 'var(--primary)'} />
          {label}
        </div>
        <ChevronRight size={14} color="var(--text-muted)" />
      </>
    );

    return href ? (
      <Link href={href} style={style}
        onMouseEnter={e => (e.currentTarget.style.background = danger ? 'var(--danger-light)' : 'var(--surface-2)')}
        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
      >{inner}</Link>
    ) : (
      <button style={style}
        onClick={() => logout()}
        onMouseEnter={e => (e.currentTarget.style.background = danger ? 'var(--danger-light)' : 'var(--surface-2)')}
        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
      >{inner}</button>
    );
  };

  return (
    <main style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />

      <div className="container" style={{ padding: '2.5rem 1.5rem' }}>
        <div className="profile-layout" style={{
          display: 'grid',
          gridTemplateColumns: '18rem 1fr',
          gap: '1.5rem',
          alignItems: 'start',
        }}>

          {/* ─── Sidebar ─── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

            {/* Avatar Card */}
            <div style={{
              background: '#fff',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-xl)',
              padding: '2rem 1.5rem',
              textAlign: 'center',
              boxShadow: 'var(--shadow-xs)',
            }}>
              <div style={{ position: 'relative', display: 'inline-block', marginBottom: '1rem' }}>
                <div style={{
                  width: '5rem',
                  height: '5rem',
                  background: 'linear-gradient(135deg, var(--primary) 0%, #1e3a8a 100%)',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  fontWeight: 800,
                  fontSize: '1.5rem',
                  margin: '0 auto',
                  boxShadow: 'var(--shadow-primary)',
                }}>
                  {initials}
                </div>
                <div style={{
                  position: 'absolute', bottom: 0, right: 0,
                  width: '1.25rem', height: '1.25rem',
                  background: 'var(--success)',
                  borderRadius: '50%',
                  border: '2px solid #fff',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Shield size={10} color="#fff" />
                </div>
              </div>

              <h2 style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontWeight: 700, fontSize: '1rem',
                color: 'var(--text-primary)', marginBottom: '0.25rem',
              }}>
                {displayName}
              </h2>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                {user.email}
              </p>
              <span className="badge badge-blue">{user.role}</span>
            </div>

            {/* Nav links */}
            <div style={{
              background: '#fff',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-xl)',
              padding: '0.5rem',
              boxShadow: 'var(--shadow-xs)',
            }}>
              <NavItem href="/orders" icon={ShoppingBag} label="My Orders" />
              <NavItem icon={LogOut} label="Sign Out" danger />
            </div>
          </div>

          {/* ─── Main Content ─── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

            {/* Account Info */}
            <div style={{
              background: '#fff',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-xl)',
              padding: '1.5rem',
              boxShadow: 'var(--shadow-xs)',
            }}>
              <h3 style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontWeight: 700, fontSize: '1rem',
                color: 'var(--text-primary)', marginBottom: '1.25rem',
                paddingBottom: '0.875rem',
                borderBottom: '1px solid var(--border)',
              }}>
                Account Information
              </h3>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                {[
                  { label: 'First Name', value: user.firstName || '—', icon: User },
                  { label: 'Last Name', value: user.lastName || '—', icon: User },
                  { label: 'Email Address', value: user.email, icon: Mail },
                  { label: 'Account Role', value: user.role, icon: Shield },
                ].map(({ label, value, icon: Icon }) => (
                  <div key={label} style={{
                    padding: '0.875rem 1rem',
                    background: 'var(--surface-2)',
                    borderRadius: 'var(--radius)',
                    display: 'flex',
                    gap: '0.625rem',
                    alignItems: 'flex-start',
                  }}>
                    <Icon size={15} color="var(--primary)" style={{ marginTop: '0.125rem', flexShrink: 0 }} />
                    <div style={{ minWidth: 0 }}>
                      <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 500, marginBottom: '0.125rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                        {label}
                      </p>
                      <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {value}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Change Password */}
            <div style={{
              background: '#fff',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-xl)',
              padding: '1.5rem',
              boxShadow: 'var(--shadow-xs)',
            }}>
              <h3 style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontWeight: 700, fontSize: '1rem',
                color: 'var(--text-primary)', marginBottom: '1.25rem',
                paddingBottom: '0.875rem',
                borderBottom: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
              }}>
                <Lock size={16} color="var(--primary)" />
                Change Password
              </h3>

              {status && (
                <div className={`alert ${status.type === 'success' ? 'alert-success' : 'alert-danger'} animate-fade-in`}
                  style={{ marginBottom: '1.25rem' }}>
                  {status.type === 'success' ? <Check size={16} /> : <AlertCircle size={16} />}
                  {status.message}
                </div>
              )}

              <form onSubmit={handlePasswordChange} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {/* Current Password */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                  <label style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                    Current Password
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={15} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                      type={showCurrent ? 'text' : 'password'}
                      required
                      value={passwordData.currentPassword}
                      onChange={e => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                      className="input input-icon-left"
                      style={{ paddingRight: '2.75rem' }}
                      placeholder="Enter current password"
                    />
                    <button type="button" onClick={() => setShowCurrent(!showCurrent)}
                      style={{ position: 'absolute', right: '0.875rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}>
                      {showCurrent ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  {/* New Password */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                    <label style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                      New Password
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Lock size={15} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                      <input
                        type={showNew ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={passwordData.newPassword}
                        onChange={e => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                        className="input input-icon-left"
                        style={{ paddingRight: '2.75rem' }}
                        placeholder="Min 6 characters"
                      />
                      <button type="button" onClick={() => setShowNew(!showNew)}
                        style={{ position: 'absolute', right: '0.875rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}>
                        {showNew ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>

                  {/* Confirm */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                    <label style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                      Confirm Password
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Lock size={15} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                      <input
                        type="password"
                        required
                        value={passwordData.confirmPassword}
                        onChange={e => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                        className="input input-icon-left"
                        placeholder="Confirm new password"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <button
                    type="submit"
                    disabled={isUpdating}
                    className="btn btn-primary"
                    style={{ minWidth: '10rem' }}
                  >
                    {isUpdating ? (
                      <div className="spinner" style={{ borderTopColor: '#fff' }} />
                    ) : (
                      <>
                        <Check size={16} />
                        Update Password
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
