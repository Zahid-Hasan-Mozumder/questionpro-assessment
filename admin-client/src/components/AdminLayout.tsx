'use client';

import React from 'react';
import Sidebar from './Sidebar';
import { useAuth } from '@/context/AuthContext';
import { Menu } from 'lucide-react';

const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { admin, loading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-surface gap-5">
        <div className="relative">
          <div className="w-14 h-14 rounded-full border-[3px] border-blue-100 border-t-primary-light animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-6 h-6 rounded-full bg-primary/10"></div>
          </div>
        </div>
        <p className="text-primary/50 font-semibold text-sm tracking-wide">Loading Portal...</p>
      </div>
    );
  }

  if (!admin) {
    return null; // AuthContext handles redirect
  }

  return (
    <div className="flex min-h-screen bg-surface font-sans">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Mobile Menu Button */}
        <button 
          className="lg:hidden fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-br from-primary to-accent text-white rounded-2xl shadow-blue-lg z-40 flex items-center justify-center hover:scale-105 transition-all duration-300 active:scale-95"
          onClick={() => setSidebarOpen(true)}
        >
          <Menu size={24} />
        </button>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-10 lg:p-12">
          <div className="max-w-[1600px] mx-auto fade-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
