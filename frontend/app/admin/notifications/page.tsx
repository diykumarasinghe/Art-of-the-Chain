'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Bell, CheckCircle, Trash2, LayoutDashboard, RefreshCw, AlertTriangle } from 'lucide-react';
import { api } from '@/services/api';
import AdminLayout from '@/components/admin/AdminLayout';

interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  orderId?: string;
}

export default function AdminNotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState('');

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getNotifications();
      const mapped = (data.notifications || []).map((n: any) => ({
        id: n._id || n.id,
        type: n.type,
        title: n.title,
        message: n.message,
        read: n.read,
        createdAt: n.createdAt,
        orderId: n.orderId,
      }));
      setNotifications(mapped);
    } catch (e) {
      console.error('Failed to load admin notifications', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handleMarkAllRead = async () => {
    try {
      await api.markAllNotificationsAsRead();
      setSuccessMsg('All notifications marked as read.');
      setTimeout(() => setSuccessMsg(''), 2500);
      loadNotifications();
      // Dispatch a storage event to synchronize layouts
      window.dispatchEvent(new Event('storage'));
    } catch (e) {
      console.error(e);
      alert('Failed to mark notifications as read.');
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header Banner */}
        <div 
          className="relative overflow-hidden rounded-3xl p-6 sm:p-8 border border-lilac/50 bg-gradient-to-r from-[#F5EAF8] via-[#EFE3FF] to-[#FFFFFF] shadow-sm flex flex-col md:flex-row justify-between items-center gap-6"
        >
          <div className="flex items-center gap-4.5 w-full md:w-auto">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center border border-lilac/30 shadow-xs flex-shrink-0">
              <Bell className="h-8 w-8 text-purple-primary" />
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-pink-accent uppercase tracking-wider">
                Console Alert Logs 📢
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-purple-text mt-1">
                System Notifications
              </h1>
              <p className="text-xs text-purple-text/60 font-semibold mt-1">
                Review automated client actions, order custom requests, and bank transfer uploads.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 w-full md:w-auto justify-end">
            <button 
              onClick={loadNotifications}
              className="flex items-center justify-center gap-1.5 px-4.5 py-2.5 rounded-full border border-lilac text-xs font-bold bg-white text-purple-text hover:bg-lavender/30 shadow-sm transition-colors cursor-pointer"
            >
              <RefreshCw className="h-4 w-4 text-purple-primary" />
              Refresh
            </button>
            {notifications.length > 0 && (
              <button 
                onClick={handleMarkAllRead}
                className="flex items-center justify-center gap-1.5 px-4.5 py-2.5 rounded-full bg-purple-primary hover:bg-purple-primary/95 text-white text-xs font-bold shadow-md transition-colors cursor-pointer"
              >
                <CheckCircle className="h-4 w-4" />
                Mark All Read
              </button>
            )}
          </div>
        </div>

        {successMsg && (
          <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200/50 p-4 rounded-2xl text-emerald-800 text-xs font-bold animate-fadeIn">
            <CheckCircle className="h-4.5 w-4.5 text-emerald-600" />
            {successMsg}
          </div>
        )}

        {/* Notifications Listing */}
        {loading ? (
          <div className="flex h-96 items-center justify-center bg-white rounded-3xl border border-lilac">
            <div className="animate-spin h-8 w-8 border-3 border-purple-primary border-t-transparent rounded-full" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="bg-white border rounded-[32px] p-12 text-center space-y-4" style={{ borderColor: '#F3D7FF' }}>
            <div className="w-16 h-16 rounded-full bg-lavender/10 text-purple-primary flex items-center justify-center mx-auto border border-lilac/30">
              <Bell className="h-6 w-6" />
            </div>
            <h3 className="font-display text-lg font-bold text-purple-text">No notifications yet.</h3>
            <p className="text-xs text-purple-text/50 font-semibold max-w-sm mx-auto leading-relaxed">
              When customers submit new order requests, upload bank transfer slips, or confirm online checkouts, updates will log here.
            </p>
          </div>
        ) : (
          <div className="bg-white border rounded-[32px] overflow-hidden shadow-sm" style={{ borderColor: '#F3D7FF' }}>
            <div className="divide-y divide-lilac/30">
              {notifications.map((noti) => (
                <div 
                  key={noti.id} 
                  className={`p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-all hover:bg-lavender/5 ${
                    noti.read ? 'bg-white opacity-85' : 'bg-pink-light/5 border-l-4 border-pink-accent'
                  }`}
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="font-bold text-sm text-purple-text">{noti.title}</span>
                      {!noti.read && (
                        <span className="px-2 py-0.5 bg-pink-accent/10 border border-pink-accent/20 text-pink-accent font-extrabold text-[8px] rounded-full uppercase tracking-wider">
                          Unread
                        </span>
                      )}
                      {noti.orderId && (
                        <Link 
                          href={`/admin/orders?filter=ALL&search=${noti.orderId}`}
                          className="px-2 py-0.5 bg-[#F5EAF8] border border-lilac/50 hover:bg-[#ebd5f1] text-purple-primary font-bold text-[8px] rounded-full uppercase tracking-wider transition-colors"
                        >
                          Order: #{noti.orderId.toUpperCase()}
                        </Link>
                      )}
                    </div>
                    <p className="text-xs text-purple-text/70 font-semibold max-w-2xl leading-relaxed">
                      {noti.message}
                    </p>
                    <span className="block text-[9px] text-purple-text/40 font-bold uppercase tracking-wider">
                      {new Date(noti.createdAt).toLocaleString('en-GB')}
                    </span>
                  </div>

                  {!noti.read && (
                    <button 
                      onClick={async () => {
                        try {
                          await api.markNotificationAsRead(noti.id);
                          loadNotifications();
                          window.dispatchEvent(new Event('storage'));
                        } catch (e) {
                          console.error(e);
                        }
                      }}
                      className="px-4 py-2 border border-lilac hover:bg-lavender/10 text-purple-primary text-[10px] font-bold rounded-xl transition-all self-end sm:self-auto cursor-pointer"
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </AdminLayout>
  );
}
