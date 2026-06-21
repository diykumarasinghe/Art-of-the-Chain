'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { AlertTriangle, ShieldCheck, Bell } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import AdminSidebar from './AdminSidebar';
import { api } from '../../services/api';

interface AdminLayoutProps {
  children: React.ReactNode;
}

interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  timestamp: string;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const { isAdmin, loginAsAdmin, user } = useAuth();
  const [adminNotis, setAdminNotis] = useState<NotificationItem[]>([]);
  const [showNotis, setShowNotis] = useState(false);

  const loadNotifications = useCallback(async () => {
    try {
      const data = await api.getNotifications();
      const mapped = (data.notifications || []).map((n: any) => ({
        id: n._id || n.id,
        type: n.type,
        title: n.title,
        message: n.message,
        read: n.read,
        timestamp: n.createdAt,
      }));
      setAdminNotis(mapped);
    } catch (e) {
      console.error(e);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      loadNotifications();
      const interval = setInterval(loadNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [isAdmin, loadNotifications]);

  const clearNotifications = async () => {
    try {
      await api.markAllNotificationsAsRead();
      loadNotifications();
    } catch (e) {
      console.error(e);
    }
  };

  const markNotificationsAsRead = async () => {
    try {
      await api.markAllNotificationsAsRead();
      loadNotifications();
    } catch (e) {
      console.error(e);
    }
  };

  const unreadCount = adminNotis.filter(n => !n.read).length;

  // Guard: If not admin, show premium callout but allow quick admin login
  if (!isAdmin) {
    return (
      <div className="bg-white min-h-screen py-16 px-6 flex items-center justify-center">
        <div
          className="w-full max-w-lg bg-white border border-lilac rounded-3xl p-8 shadow-xl text-center space-y-6"
        >
          <div className="w-16 h-16 rounded-full bg-red-50 text-red-500 flex items-center justify-center mx-auto border border-red-200">
            <AlertTriangle className="h-8 w-8" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-purple-text">
            Admin Access Required
          </h1>
          <p className="text-xs text-purple-text/60 font-semibold leading-relaxed">
            This workspace contains administration metrics, product catalog inventories, and shipping order queues. You must be authenticated as an Admin to access it.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <Link
              href="/login"
              className="px-6 py-2.5 rounded-full border border-lilac text-xs font-bold text-purple-text hover:bg-lavender/30"
            >
              Sign In Page
            </Link>
            <button
              onClick={() => {
                loginAsAdmin();
                setTimeout(() => {
                  window.location.reload();
                }, 100);
              }}
              className="flex items-center justify-center gap-1.5 px-6 py-2.5 bg-purple-primary text-white rounded-full text-xs font-bold shadow-sm hover:opacity-90 cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4" />
              Demo Login as Admin
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen flex flex-col lg:flex-row">
      {/* Sidebar navigation */}
      <AdminSidebar />

      {/* Main console content */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Top Header bar with Notification badge */}
        <header className="bg-white border-b px-6 py-4 flex justify-between items-center relative" style={{ borderColor: '#F3D7FF' }}>
          <div className="text-xs text-purple-text/60 font-bold uppercase tracking-wider">
            Workspace: <span className="text-purple-primary">Owner Mode</span>
          </div>

          <div className="flex items-center gap-4 relative">
            {/* Notification Badge UI */}
            <button
              onClick={() => {
                setShowNotis(!showNotis);
                if (unreadCount > 0) markNotificationsAsRead();
              }}
              className="relative h-9 w-9 bg-white rounded-full border border-lilac flex items-center justify-center cursor-pointer hover:bg-lavender/30 transition-colors"
              title="Notifications"
            >
              <Bell className="h-4 w-4 text-purple-text" />
              {unreadCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-pink-accent text-white font-extrabold text-[9px] h-5 w-5 rounded-full flex items-center justify-center animate-bounce">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notifications Dropdown Panel */}
            {showNotis && (
              <div
                className="absolute right-0 top-11 mt-1 w-72 bg-white border border-lilac rounded-2xl shadow-xl z-50 p-4 space-y-3"
                onMouseLeave={() => setShowNotis(false)}
              >
                <div className="flex justify-between items-center border-b pb-2" style={{ borderColor: '#F3D7FF' }}>
                  <h4 className="text-[10px] font-bold text-purple-text uppercase tracking-wider">Unread Alerts ({unreadCount})</h4>
                  <button
                    onClick={clearNotifications}
                    className="text-[9px] font-bold text-red-500 hover:underline uppercase"
                  >
                    Clear All
                  </button>
                </div>

                {adminNotis.length === 0 ? (
                  <p className="text-[10px] text-purple-text/45 text-center py-4 font-semibold uppercase">No alerts on record.</p>
                ) : (
                  <div className="space-y-2 max-h-56 overflow-y-auto">
                    {adminNotis.map(noti => (
                      <div
                        key={noti.id}
                        className={`p-2.5 rounded-xl border text-[11px] font-semibold ${noti.read ? 'bg-cream/10 border-lilac/30' : 'bg-pink-light/10 border-pink-accent/25'}`}
                      >
                        <div className="text-purple-text font-bold">{noti.title}</div>
                        <div className="text-purple-text/70 mt-0.5 leading-relaxed">{noti.message}</div>
                        <div className="text-[8px] text-purple-text/45 mt-1">{new Date(noti.timestamp).toLocaleTimeString()}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="text-right text-xs font-bold text-purple-text">
              <span>{user?.name}</span>
              <span className="block text-[8px] text-purple-text/50 font-bold uppercase tracking-wider mt-0.5">Administrator</span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
