'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function Home() {
  const { admin, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (admin) {
        router.push('/dashboard');
      } else {
        router.push('/login');
      }
    }
  }, [admin, loading, router]);

  return (
    <div className="h-screen flex flex-col items-center justify-center bg-surface gap-4">
      <div className="relative">
        <div className="w-12 h-12 rounded-full border-[3px] border-blue-100 border-t-primary-light animate-spin"></div>
      </div>
      <p className="text-sm font-semibold text-primary/60 tracking-wide">Initializing...</p>
    </div>
  );
}
