'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { 
  LayoutDashboard, ShoppingCart, Users, User, LogOut, 
  ChevronRight, ClipboardList, DollarSign, CreditCard, Sparkles, 
  Bell, Tag
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { api } from '../../services/api';

function SidebarNavContent() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const filter = searchParams?.get('filter') || null;
  const { logout } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const data = await api.getNotifications();
        const count = (data.notifications || []).filter((n: any) => !n.read).length;
        setUnreadCount(count);
      } catch (e) {
        console.error(e);
      }
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, []);

  const links = [
    { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Orders', href: '/admin/orders', icon: ShoppingCart },
    { label: 'Pending Reviews', href: '/admin/orders?filter=PENDING_REVIEW', icon: ClipboardList },
    { label: 'Quotations', href: '/admin/orders?filter=QUOTED', icon: DollarSign },
    { label: 'Payments', href: '/admin/payments', icon: CreditCard },
    { label: 'Production', href: '/admin/production', icon: Sparkles },
    { label: 'Products', href: '/admin/products', icon: Tag },
    { label: 'Customers', href: '/admin/customers', icon: Users },
    { label: 'Notifications', href: '/admin/notifications', icon: Bell },
    { label: 'Profile', href: '/admin/profile', icon: User },
  ];

  return (
    <aside 
      className="w-full lg:w-64 bg-white border-r flex-shrink-0 flex flex-col justify-between p-6 shadow-sm font-sans"
      style={{ borderColor: '#F3D7FF' }}
    >
      <div className="space-y-8">
        {/* Brand header */}
        <div className="border-b pb-4" style={{ borderColor: '#F3D7FF' }}>
          <span className="text-xs font-bold text-pink-accent uppercase tracking-widest">Control Panel</span>
          <h2 className="font-display text-lg font-extrabold text-purple-text mt-0.5">Art of the Chain</h2>
        </div>

        {/* Sidebar Nav */}
        <nav className="flex flex-col gap-2">
          {links.map((link) => {
            const Icon = link.icon;
            let isActive = false;
            
            if (link.href === '/admin/dashboard') {
              isActive = pathname === '/admin/dashboard';
            } else if (link.href === '/admin/orders') {
              isActive = pathname === '/admin/orders' && !filter;
            } else if (link.href === '/admin/orders?filter=PENDING_REVIEW') {
              isActive = pathname === '/admin/orders' && filter === 'PENDING_REVIEW';
            } else if (link.href === '/admin/orders?filter=QUOTED') {
              isActive = pathname === '/admin/orders' && filter === 'QUOTED';
            } else {
              isActive = pathname === link.href;
            }

            return (
              <Link
                key={link.label}
                href={link.href}
                className="flex items-center justify-between p-3.5 rounded-2xl transition-all text-xs font-bold hover:bg-lavender/20 cursor-pointer select-none"
                style={{
                  background: isActive ? '#9B4DE0' : 'transparent',
                  color: isActive ? 'white' : '#3F2A56',
                  border: isActive ? '1px solid #9B4DE0' : '1px solid transparent',
                }}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="h-4.5 w-4.5" />
                  <span>{link.label}</span>
                </div>
                {link.label === 'Notifications' && unreadCount > 0 && (
                  <span className="bg-[#E978A7] text-white font-extrabold text-[9px] h-5 w-5 rounded-full flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
                {isActive && link.label !== 'Notifications' && <ChevronRight className="h-3.5 w-3.5 text-white" />}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Logout bottom */}
      <div className="border-t pt-4 mt-6" style={{ borderColor: '#F3D7FF' }}>
        <button
          onClick={logout}
          className="w-full flex items-center gap-2.5 p-3 rounded-2xl text-xs font-bold text-red-500 hover:bg-red-50 transition-colors cursor-pointer text-left"
        >
          <LogOut className="h-4.5 w-4.5" />
          <span>Exit Console</span>
        </button>
      </div>
    </aside>
  );
}

export default function AdminSidebar() {
  return (
    <Suspense fallback={
      <aside className="w-full lg:w-64 bg-white border-r flex-shrink-0 flex flex-col p-6 shadow-sm" style={{ borderColor: '#F3D7FF' }}>
        <div className="border-b pb-4" style={{ borderColor: '#F3D7FF' }}>
          <span className="text-xs font-bold text-pink-accent uppercase tracking-widest">Control Panel</span>
          <h2 className="font-display text-lg font-extrabold text-purple-text mt-0.5">Art of the Chain</h2>
        </div>
      </aside>
    }>
      <SidebarNavContent />
    </Suspense>
  );
}
