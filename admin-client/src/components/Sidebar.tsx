'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';
import {
  LogOut,
  ChevronUp,
  ChevronDown,
  CheckCircle2
} from 'lucide-react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const pathname = usePathname();
  const { admin, logout, refreshProfile } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);

  React.useEffect(() => {
    onClose();
  }, [pathname]);

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: 'dashboard' },
    { name: 'Inventory', path: '/inventory', icon: 'inventory_2' },
    { name: 'Orders', path: '/orders', icon: 'shopping_cart' },
    { name: 'User Management', path: '/users', icon: 'group' },
    { name: 'Admin Management', path: '/admins', icon: 'shield_person' },
  ];

  const fullName = admin?.firstName && admin?.lastName
    ? `${admin.firstName} ${admin.lastName}`
    : admin?.name || 'Super Admin';

  const initials = admin?.firstName && admin?.lastName
    ? `${admin.firstName[0]}${admin.lastName[0]}`
    : admin?.email?.substring(0, 2).toUpperCase() || 'SA';

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-primary/20 backdrop-blur-sm z-40 lg:hidden animate-in fade-in duration-300"
          onClick={onClose}
        />
      )}

      <aside className={cn(
        "w-[272px] bg-white border-r border-neutral-border flex flex-col h-screen shrink-0 transition-all duration-300 z-50 fixed lg:sticky top-0 left-0",
        isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
        {/* Brand */}
        <div className="h-20 flex items-center px-6 border-b border-neutral-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
              <span className="material-symbols-outlined text-xl">shopping_basket</span>
            </div>
            <div>
              <p className="text-sm font-bold text-primary leading-tight tracking-tight">FreshMart</p>
              <p className="text-[10px] font-medium text-neutral uppercase tracking-widest">Admin</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto">
          <p className="px-4 mb-3 text-[10px] font-bold text-neutral uppercase tracking-[0.15em]">Main Menu</p>
          {menuItems.map((item) => {
            const isActive = pathname === item.path;

            return (
              <Link
                key={item.path}
                href={item.path}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group overflow-hidden",
                  isActive
                    ? "bg-gradient-to-r from-primary to-accent text-white shadow-lg shadow-primary/20"
                    : "text-neutral hover:bg-surface hover:text-primary"
                )}
              >
                <span className={cn(
                  "material-symbols-outlined text-xl transition-colors",
                  isActive ? "text-white" : "text-neutral group-hover:text-primary"
                )}>
                  {item.icon}
                </span>
                <span className="text-sm font-semibold truncate">{item.name}</span>
                {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white/80"></div>}
              </Link>
            );
          })}
        </nav>

        {/* Profile Section */}
        <div className="p-3 border-t border-neutral-border">
          <DropdownMenu.Root onOpenChange={setProfileOpen}>
            <DropdownMenu.Trigger asChild>
              <button className={cn(
                "w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 group overflow-hidden",
                profileOpen ? "bg-surface" : "hover:bg-surface"
              )}>
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center text-primary font-bold text-sm border border-neutral-border shadow-sm shrink-0">
                  {initials}
                </div>
                <div className="flex-1 text-left overflow-hidden">
                  <p className="text-sm font-bold text-primary truncate leading-tight mb-0.5">{fullName}</p>
                  <p className="text-[11px] text-neutral font-medium truncate leading-none">{admin?.email}</p>
                </div>
                <div className="text-neutral group-hover:text-primary transition-colors shrink-0">
                  {profileOpen ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
                </div>
              </button>
            </DropdownMenu.Trigger>

            <DropdownMenu.Portal>
              <DropdownMenu.Content
                className="w-60 bg-white rounded-xl p-1.5 shadow-blue-xl border border-neutral-border z-[60] animate-in slide-in-from-bottom-2 duration-200 overflow-hidden"
                sideOffset={12}
                align="start"
              >
                <div className="px-3 py-4 border-b border-neutral-border mb-1">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center text-primary font-bold text-sm border border-neutral-border shadow-sm">
                      {initials}
                    </div>
                    <div className="overflow-hidden">
                      <p className="text-sm font-bold text-primary leading-none mb-1 truncate">{fullName}</p>
                      <p className="text-[11px] text-neutral font-medium truncate">{admin?.email}</p>
                    </div>
                  </div>
                </div>

                <Link href="/profile">
                  <DropdownMenu.Item
                    className="flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-semibold text-neutral hover:text-primary hover:bg-surface outline-none cursor-pointer transition-colors"
                  >
                    <CheckCircle2 size={18} />
                    Profile
                  </DropdownMenu.Item>
                </Link>

                <DropdownMenu.Item
                  className="flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-semibold text-rose-500 hover:bg-rose-50 outline-none cursor-pointer transition-colors mt-1"
                  onSelect={() => logout()}
                >
                  <LogOut size={18} />
                  Log out
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </div>
      </aside>

      {/* Global CSS for Material Symbols */}
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0');
      `}</style>
    </>
  );
};

export default Sidebar;
