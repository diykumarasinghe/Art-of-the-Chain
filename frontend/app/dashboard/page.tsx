'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { 
  User, ShoppingBag, Clock, CheckCircle, MapPin, Phone, Mail, 
  Sparkles, MessageSquare, ArrowRight, Bell, Heart, Gift, 
  CreditCard, DollarSign, ListOrdered, Calendar, ChevronRight
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { api } from '@/services/api';
import { Order, OrderStatus } from '@/types';
import OrderStatusBadge from '@/components/orders/OrderStatusBadge';
import { getWhatsAppLink } from '@/utils/whatsapp';

export default function CustomerDashboardPage() {
  const router = useRouter();
  const { user, logout } = useAuth();
  
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'orders' | 'timeline' | 'quotes' | 'payments' | 'notifications' | 'profile'>('dashboard');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [timelineFilter, setTimelineFilter] = useState<'ALL' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED_REJECTED'>('ALL');
  
  // Notification logs state
  const [notifications, setNotifications] = useState<string[]>([]);
  const [dbNotifications, setDbNotifications] = useState<any[]>([]);

  // Payment states
  const [paymentType, setPaymentType] = useState<'ONLINE' | 'BANK_TRANSFER'>('ONLINE');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [bankSlipUrl, setBankSlipUrl] = useState('');
  const [isSubmittingPayment, setIsSubmittingPayment] = useState(false);

  // Guard: Protect customer dashboard route
  useEffect(() => {
    const savedUser = localStorage.getItem('aotc_user');
    if (!savedUser) {
      router.push('/login');
      return;
    }
    
    const parsed = JSON.parse(savedUser);
    if (parsed.role === 'admin') {
      router.push('/admin');
    }
  }, [router]);

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const allOrders = await api.getCustomerOrders();
      setOrders(allOrders);

      try {
        const notiData = await api.getNotifications();
        setDbNotifications(notiData.notifications || []);
      } catch (notiErr) {
        console.error('Failed to load notifications', notiErr);
      }

      if (allOrders.length > 0 && !selectedOrderId) {
        setSelectedOrderId(allOrders[0].id);
      }

      // Check status change notifications
      const seenKey = `aotc_user_seen_orders_${user.email}`;
      const seenData = localStorage.getItem(seenKey);
      const seenOrders: string[] = seenData ? JSON.parse(seenData) : [];

      const newNotifications: string[] = [];
      allOrders.forEach(o => {
        const identifier = `${o.id}-${o.status}`;
        if (!seenOrders.includes(identifier) && seenOrders.length > 0) {
          newNotifications.push(`Order #${o.id.toUpperCase()} was updated to ${o.status.replace(/_/g, ' ')}!`);
        }
      });
      setNotifications(newNotifications);
    } catch (e) {
      console.error('Failed to load dashboard metrics', e);
    } finally {
      setLoading(false);
    }
  }, [user, selectedOrderId]);

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user, loadData]);

  // Tab navigation handler from URL query or hash
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab');
      if (tabParam === 'notifications') {
        setActiveTab('notifications');
      } else if (tabParam === 'profile') {
        setActiveTab('profile');
      }
      
      const hash = window.location.hash;
      if (hash === '#profile') {
        setActiveTab('profile');
      } else if (hash === '#notifications') {
        setActiveTab('notifications');
      }
    }
  }, []);

  // Automatically mark all notifications as read when visiting notifications tab
  useEffect(() => {
    if (activeTab === 'notifications' && user) {
      const markAllAsRead = async () => {
        try {
          await api.markAllNotificationsAsRead();
          const notiData = await api.getNotifications();
          setDbNotifications(notiData.notifications || []);
        } catch (e) {
          console.error(e);
        }
      };
      markAllAsRead();
    }
  }, [activeTab, user]);

  // Check for successful Stripe payment callback
  useEffect(() => {
    if (!user) return;
    
    const params = new URLSearchParams(window.location.search);
    const payment = params.get('payment');
    const orderId = params.get('orderId');

    if (payment === 'success' && orderId) {
      const verify = async () => {
        try {
          await api.verifyPayment(orderId);
          alert(`Payment for order ${orderId.toUpperCase()} verified successfully!`);
          
          // Clear query params from the URL bar to avoid re-triggering
          const newUrl = window.location.pathname;
          window.history.replaceState({}, '', newUrl);
          
          loadData();
        } catch (err: any) {
          console.error('Payment verification failed:', err);
          alert(err.message || 'Payment verification failed.');
        }
      };
      verify();
    }
  }, [user, loadData]);

  const markNotificationsAsSeen = () => {
    if (!user) return;
    const seenKey = `aotc_user_seen_orders_${user.email}`;
    const allSeenIdentifiers = orders.map(o => `${o.id}-${o.status}`);
    localStorage.setItem(seenKey, JSON.stringify(allSeenIdentifiers));
    setNotifications([]);
  };

  const handleWhatsAppContact = (text: string) => {
    window.open(getWhatsAppLink(text), '_blank');
  };

  // Find currently selected order for timeline
  const selectedOrder = orders.find(o => o.id === selectedOrderId) || orders[0] || null;

  // Custom ordering timeline status nodes mapping
  const timelineMilestones = [
    { status: 'PENDING_REVIEW', label: 'Pending Review', desc: 'Awaiting admin assessment' },
    { status: 'QUOTE_SENT', label: 'Quote Sent', desc: 'Personalized quote sent' },
    { status: 'PAYMENT_PENDING', label: 'Payment Pending', desc: 'Awaiting confirmation' },
    { status: 'PAYMENT_COMPLETED', label: 'Payment Confirmed', desc: 'Paid & ready to craft' },
    { status: 'PROCESSING', label: 'Processing', desc: 'Stitching your item' },
    { status: 'QUALITY_CHECK', label: 'Quality Check', desc: 'Checking thread loops' },
    { status: 'READY_FOR_PICKUP', label: 'Ready', desc: 'Passed inspections' },
    { status: 'DISPATCHED', label: 'Dispatched', desc: 'Parcel with courier' },
    { status: 'DELIVERED', label: 'Delivered', desc: 'Arrived with love' },
  ];

  // Helper to verify if payment is confirmed
  const isPaymentConfirmed = (order: Order): boolean => {
    if (!order) return false;
    if (order.paymentStatus === 'PAID') return true;
    if (order.payment?.paymentStatus === 'PAID') return true;
    if (order.payment?.status === 'PAID') return true;
    const paidStatuses = ['PAYMENT_COMPLETED', 'PROCESSING', 'QUALITY_CHECK', 'READY_FOR_PICKUP', 'DISPATCHED', 'DELIVERED'];
    return paidStatuses.includes(order.status);
  };

  // Helper to determine milestone state
  const getMilestoneState = (milestoneStatus: string, order: Order) => {
    const hierarchy = [
      'PENDING_REVIEW',
      'QUOTE_SENT',
      'PAYMENT_PENDING',
      'PAYMENT_COMPLETED',
      'PROCESSING',
      'QUALITY_CHECK',
      'READY_FOR_PICKUP',
      'DISPATCHED',
      'DELIVERED'
    ];

    const currentStatus = order.status;
    const isPaid = isPaymentConfirmed(order);

    if (currentStatus === 'REJECTED' || currentStatus === 'CANCELLED') {
      return 'inactive';
    }

    let currentIdx = hierarchy.indexOf(currentStatus);

    if ((isPaid || currentStatus === 'PAYMENT_COMPLETED') && currentIdx < 4) {
      currentIdx = 4; // Bumps highlighted step to PROCESSING
    }

    const milestoneIdx = hierarchy.indexOf(milestoneStatus);

    if (hierarchy[currentIdx] === milestoneStatus) {
      return 'active';
    }

    if (currentIdx > milestoneIdx && currentIdx !== -1) {
      return 'completed';
    }

    return 'upcoming';
  };

  // Handle Pay Submission
  const handlePayConfirm = async (orderId: string) => {
    setIsSubmittingPayment(true);
    try {
      if (paymentType === 'ONLINE') {
        const res = await api.payOrder(orderId);
        if (res.url) {
          window.location.href = res.url;
          return;
        } else {
          throw new Error('No payment URL returned from server.');
        }
      }
      
      if (paymentType === 'BANK_TRANSFER') {
        if (!bankSlipUrl) {
          alert('Please specify the mock bank receipt filename.');
          setIsSubmittingPayment(false);
          return;
        }

        await api.updateOrderDetails(orderId, {
          status: 'PAYMENT_PENDING',
          paymentType,
          paymentSlipUrl: bankSlipUrl,
          paymentVerified: false,
        });

        alert('Payment submitted successfully! Your order is now in PAYMENT_PENDING state awaiting admin verification.');
        
        // Clear forms
        setBankSlipUrl('');
        loadData();
      }
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Failed to process payment.');
    } finally {
      setIsSubmittingPayment(false);
    }
  };

  // Stats
  const newQuotes = orders.filter(o => o.status === 'QUOTE_SENT' && !isPaymentConfirmed(o));
  const activeOrdersCount = orders.filter(o => !['DELIVERED', 'REJECTED', 'CANCELLED'].includes(o.status)).length;
  const completedCount = orders.filter(o => o.status === 'DELIVERED').length;

  if (!user) {
    return (
      <div className="bg-white min-h-screen flex items-center justify-center">
        <div className="text-center font-bold text-purple-text">Loading Session...</div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen py-8 px-4 sm:px-6 md:py-10 text-purple-text">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Welcome header */}
        <div className="relative overflow-hidden rounded-[32px] p-6 sm:p-8 md:p-10 shadow-sm border border-lilac/50 bg-gradient-to-r from-[#F5EAF8] via-[#EFE3FF] to-[#FFFFFF]">
          <div className="absolute top-4 left-1/4 text-pink-accent/25 animate-pulse"><Sparkles className="h-5 w-5" /></div>
          <div className="max-w-xl space-y-3 relative z-10">
            <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold text-purple-text leading-tight">
              Welcome back, <span className="text-pink-accent">{user.name}</span>! 👋
            </h1>
            <p className="text-xs sm:text-sm text-purple-text/70 font-semibold max-w-md leading-relaxed">
              Track custom crochet doll specifications, estimate quotes, check timelines, and message your coordinator.
            </p>
            <div className="pt-2 flex gap-3">
              <button 
                onClick={() => router.push('/custom-order')}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-purple-primary hover:opacity-95 text-white text-xs font-bold rounded-full transition-all shadow-md cursor-pointer"
                style={{
                  background: 'linear-gradient(135deg, #9B4DE0 0%, #E978A7 100%)',
                }}
              >
                <Heart className="h-4 w-4 fill-white" />
                Request Custom Item
              </button>
            </div>
          </div>
        </div>

        {/* Notifications Alert Banner */}
        {notifications.length > 0 && (
          <div className="bg-[#FDEAF3] border border-pink-accent/25 rounded-3xl p-5 flex items-start justify-between gap-4 animate-fadeIn">
            <div className="flex items-start gap-3">
              <Bell className="h-5 w-5 text-pink-accent mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-bold text-purple-text text-xs uppercase tracking-wider">Order Status Updates</h4>
                <div className="space-y-1.5 mt-2">
                  {notifications.map((noti, i) => (
                    <div key={i} className="text-xs font-semibold text-purple-text/85 flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-pink-accent" />
                      {noti}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <button 
              onClick={markNotificationsAsSeen}
              className="text-xs font-bold text-purple-primary hover:underline cursor-pointer flex-shrink-0 uppercase tracking-wider"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
          
          {/* 1. Sidebar Navigation */}
          <div className="lg:col-span-1 bg-white border border-lilac rounded-3xl p-5 space-y-4">
            <div className="border-b pb-3 mb-2" style={{ borderColor: '#F3D7FF' }}>
              <span className="text-[10px] font-bold text-pink-accent uppercase tracking-widest block">User Space</span>
              <h3 className="font-display text-sm font-extrabold text-purple-text mt-0.5">My Account</h3>
            </div>
            
            <nav className="flex flex-col gap-1.5">
              {[
                { id: 'dashboard', label: 'Dashboard', icon: Sparkles },
                { id: 'orders', label: 'My Orders', icon: ListOrdered },
                { id: 'timeline', label: 'Order Timeline', icon: Clock },
                { id: 'quotes', label: 'Quotes Received', icon: DollarSign },
                { id: 'payments', label: 'Payments', icon: CreditCard },
                { id: 'notifications', label: 'Notifications', icon: Bell },
                { id: 'profile', label: 'Profile', icon: User },
              ].map(tab => {
                const TabIcon = tab.icon;
                const isActive = activeTab === tab.id;
                
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id as any);
                      if (tab.id === 'notifications') markNotificationsAsSeen();
                    }}
                    className={`w-full flex items-center justify-between p-3 rounded-2xl text-xs font-bold transition-all text-left cursor-pointer hover:bg-lavender/10 ${
                      isActive 
                        ? 'bg-purple-primary text-white hover:bg-purple-primary' 
                        : 'text-purple-text'
                    }`}
                    style={{
                      background: isActive ? '#9B4DE0' : 'transparent',
                    }}
                  >
                    <div className="flex items-center gap-2.5">
                      <TabIcon className="h-4.5 w-4.5" />
                      <span>{tab.label}</span>
                    </div>
                    {tab.id === 'orders' && orders.length > 0 && (
                      <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full ${
                        isActive ? 'bg-white/20 text-white' : 'bg-purple-primary/10 text-purple-primary'
                      }`}>
                        {orders.length}
                      </span>
                    )}
                    {tab.id === 'quotes' && newQuotes.length > 0 && (
                      <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full ${
                        isActive ? 'bg-white/20 text-white' : 'bg-pink-accent text-white'
                      }`}>
                        {newQuotes.length} New
                      </span>
                    )}
                    {tab.id === 'payments' && orders.filter(o => o.status === 'QUOTE_SENT' && !isPaymentConfirmed(o)).length > 0 && (
                      <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full ${
                        isActive ? 'bg-white/20 text-white' : 'bg-amber-500/20 text-amber-700'
                      }`}>
                        {orders.filter(o => o.status === 'QUOTE_SENT' && !isPaymentConfirmed(o)).length} Pending
                      </span>
                    )}
                    {tab.id === 'notifications' && notifications.length > 0 && (
                      <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full ${
                        isActive ? 'bg-white/20 text-white' : 'bg-pink-accent text-white'
                      }`}>
                        {notifications.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
            
            <div className="border-t pt-3 mt-4" style={{ borderColor: '#F3D7FF' }}>
              <button
                onClick={logout}
                className="w-full py-2.5 bg-red-50 hover:bg-red-100 text-red-500 rounded-2xl text-xs font-bold transition-colors cursor-pointer text-center"
              >
                Logout Account
              </button>
            </div>
          </div>

          {/* 2. Main Tab Content (3/4 width) */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* Tab: Dashboard Overview */}
            {activeTab === 'dashboard' && (
              <div className="space-y-6 animate-fadeIn">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  {/* Metric Card 1 */}
                  <div className="bg-white border rounded-3xl p-5 flex items-center gap-4" style={{ borderColor: '#F3D7FF' }}>
                    <div className="w-12 h-12 rounded-2xl bg-[#F5EAF8] flex items-center justify-center text-purple-primary border border-lilac flex-shrink-0">
                      <ListOrdered className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-[10px] font-bold text-purple-text/50 uppercase tracking-wider">Active Requests</div>
                      <div className="text-xl font-extrabold text-purple-text mt-0.5">{activeOrdersCount}</div>
                    </div>
                  </div>
                  {/* Metric Card 2 */}
                  <div className="bg-white border rounded-3xl p-5 flex items-center gap-4" style={{ borderColor: '#F3D7FF' }}>
                    <div className="w-12 h-12 rounded-2xl bg-[#FFF2CC] flex items-center justify-center text-amber-500 border border-amber-200 flex-shrink-0">
                      <DollarSign className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-[10px] font-bold text-purple-text/50 uppercase tracking-wider">Awaiting Payment</div>
                      <div className="text-xl font-extrabold text-purple-text mt-0.5">{newQuotes.length}</div>
                    </div>
                  </div>
                  {/* Metric Card 3 */}
                  <div className="bg-white border rounded-3xl p-5 flex items-center gap-4" style={{ borderColor: '#F3D7FF' }}>
                    <div className="w-12 h-12 rounded-2xl bg-[#E6FFEF] flex items-center justify-center text-emerald-500 border border-emerald-200 flex-shrink-0">
                      <Gift className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-[10px] font-bold text-purple-text/50 uppercase tracking-wider">Completed Gifts</div>
                      <div className="text-xl font-extrabold text-purple-text mt-0.5">{completedCount}</div>
                    </div>
                  </div>
                </div>

                {/* Recent Custom Order Panel */}
                <div className="bg-white border rounded-[32px] p-6 space-y-4" style={{ borderColor: '#F3D7FF' }}>
                  <h3 className="font-display text-sm font-bold text-purple-text uppercase tracking-wider flex items-center gap-2 border-b pb-3" style={{ borderColor: '#F3D7FF' }}>
                    <Sparkles className="h-4.5 w-4.5 text-pink-accent" />
                    Latest Custom Request Status
                  </h3>
                  
                  {orders.length === 0 ? (
                    <div className="py-8 text-center text-xs font-bold text-purple-text/40">NO CUSTOM ORDERS SUBMITTED YET</div>
                  ) : (
                    <div className="space-y-4">
                      {(() => {
                        const latestOrder = orders[0];
                        const isConfirmed = isPaymentConfirmed(latestOrder);
                        return (
                          <div className="space-y-4">
                            <div className="bg-cream/15 border border-lilac/35 p-5 rounded-2xl space-y-4">
                              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                <div className="space-y-1.5">
                                  <span className="text-[9px] font-bold text-purple-text/45 uppercase tracking-wide">Latest Order ID</span>
                                  <h4 className="font-display font-extrabold text-purple-text text-sm">
                                    #{latestOrder.id.toUpperCase()}
                                  </h4>
                                  <div className="flex gap-2 items-center flex-wrap">
                                    <OrderStatusBadge status={latestOrder.status} />
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                      isConfirmed 
                                        ? 'bg-emerald-50 text-emerald-600 border-emerald-200' 
                                        : latestOrder.paymentStatus === 'REJECTED' || latestOrder.payment?.status === 'REJECTED'
                                        ? 'bg-red-50 text-red-600 border-red-200'
                                        : 'bg-amber-50 text-amber-600 border-amber-200'
                                    }`}>
                                      Payment: {isConfirmed ? 'PAID' : (latestOrder.paymentStatus || 'PENDING')}
                                    </span>
                                  </div>
                                </div>
                                <div className="sm:text-right space-y-1">
                                  <span className="text-[9px] font-bold text-purple-text/45 uppercase tracking-wide block">Total Amount</span>
                                  <span className="text-base font-extrabold text-purple-primary block">
                                    {latestOrder.totalAmount > 0 ? `LKR ${latestOrder.totalAmount.toLocaleString()}` : 'Awaiting Review'}
                                  </span>
                                  <span className="text-[10px] font-semibold text-purple-text/50 block">
                                    Last Updated: {new Date(latestOrder.updatedAt || latestOrder.createdAt).toLocaleDateString('en-GB')}
                                  </span>
                                </div>
                              </div>

                              {isConfirmed && (
                                <div className="bg-[#E6FFEF] border border-emerald-200 rounded-xl p-3.5 text-xs text-emerald-700 font-bold">
                                  Payment confirmed. Your order is now being processed.
                                </div>
                              )}
                            </div>
                            
                            <div className="flex flex-col sm:flex-row gap-3">
                              <button
                                onClick={() => {
                                  setSelectedOrderId(latestOrder.id);
                                  setActiveTab('timeline');
                                }}
                                className="flex-1 text-center py-2.5 bg-purple-primary/5 hover:bg-purple-primary/10 text-purple-primary rounded-xl text-xs font-bold transition-all border border-purple-primary/20"
                              >
                                View Order
                              </button>
                              {isConfirmed && (
                                <button
                                  onClick={async () => {
                                    try {
                                      await api.downloadPaymentConfirmation(latestOrder.id);
                                    } catch (err: any) {
                                      alert(err.message || 'Failed to download receipt.');
                                    }
                                  }}
                                  className="flex-1 text-center py-2.5 bg-purple-primary hover:opacity-90 text-white rounded-xl text-xs font-bold transition-all shadow-md"
                                  style={{
                                    background: 'linear-gradient(135deg, #9B4DE0 0%, #E978A7 100%)',
                                  }}
                                >
                                  Download Payment Confirmation
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Tab: My Orders */}
            {activeTab === 'orders' && (
              <div className="space-y-4 animate-fadeIn">
                <h3 className="font-display text-sm font-bold text-purple-text uppercase tracking-wider px-1">My Orders Listing</h3>
                
                {orders.length === 0 ? (
                  <div className="py-20 text-center border-2 border-dashed border-lilac rounded-3xl bg-white space-y-3">
                    <p className="text-xs font-bold text-purple-text/40 uppercase">No orders registered to your email.</p>
                    <button onClick={() => router.push('/custom-order')} className="text-xs font-bold text-pink-accent hover:underline">Click here to order custom</button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-5">
                    {[...orders]
                      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                      .map(order => {
                        const item = order.items[0];
                        const totalAmount = order.totalAmount;
                        const delivery = order.deliveryCharge || 0;
                        const basePrice = order.itemPrice || 0;
                        const isConfirmed = isPaymentConfirmed(order);
                        
                        return (
                          <div 
                            key={order.id}
                            className="bg-white border rounded-[28px] p-5 md:p-6 shadow-2xs hover:shadow-xs transition-shadow flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                            style={{ borderColor: '#F3D7FF' }}
                          >
                            <div className="flex items-center gap-4 min-w-0">
                              <div className="w-16 h-16 rounded-xl overflow-hidden border border-lilac bg-lavender/30 flex-shrink-0">
                                <img 
                                  src={item?.imageUrl || '/logo/logo.jpeg'} 
                                  alt="Order Preview" 
                                  className="w-full h-full object-cover" 
                                  onError={(e) => { (e.target as HTMLImageElement).src = '/logo/logo.jpeg'; }}
                                />
                              </div>
                              
                              <div className="min-w-0 space-y-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-display font-extrabold text-sm text-purple-text">#{order.id.toUpperCase()}</span>
                                  <OrderStatusBadge status={order.status} />
                                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                    isConfirmed 
                                      ? 'bg-emerald-50 text-emerald-600 border-emerald-200' 
                                      : order.paymentStatus === 'REJECTED' || order.payment?.status === 'REJECTED'
                                      ? 'bg-red-50 text-red-600 border-red-200'
                                      : 'bg-amber-50 text-amber-600 border-amber-200'
                                  }`}>
                                    Payment: {isConfirmed ? 'PAID' : (order.paymentStatus || 'PENDING')}
                                  </span>
                                </div>
                                <h4 className="text-xs font-bold text-purple-text truncate max-w-[280px]">
                                  {order.itemTitle || item?.name || 'Custom Crochet Request'}
                                </h4>
                                <div className="text-[10px] text-purple-text/50 font-semibold">
                                  Subtotal: LKR {basePrice.toLocaleString()} &bull; Shipping: LKR {delivery.toLocaleString()} &bull; Created: {new Date(order.createdAt).toLocaleDateString('en-GB')}
                                </div>
                              </div>
                            </div>

                            <div className="flex sm:flex-row md:flex-col items-start md:items-end justify-between w-full md:w-auto border-t md:border-0 pt-3 md:pt-0 gap-3">
                              <div className="text-left md:text-right">
                                <span className="text-[9px] font-bold text-purple-text/45 uppercase tracking-wide block">Total Quote</span>
                                <span className="font-display font-extrabold text-purple-primary text-sm">
                                  {totalAmount > 0 ? `LKR ${totalAmount.toLocaleString()}` : 'Awaiting Review'}
                                </span>
                              </div>
                              
                              <div className="flex gap-2 flex-wrap">
                                <button
                                  onClick={() => {
                                    setSelectedOrderId(order.id);
                                    setActiveTab('timeline');
                                  }}
                                  className="px-3.5 py-2 bg-white border border-lilac hover:bg-lavender/30 text-purple-text text-[10px] font-bold rounded-full transition-all shadow-2xs"
                                >
                                  View Details
                                </button>
                                
                                {order.status === 'QUOTE_SENT' && !isConfirmed && (
                                  <button
                                    onClick={() => {
                                      setSelectedOrderId(order.id);
                                      setActiveTab('payments');
                                    }}
                                    className="px-3.5 py-2 bg-pink-accent hover:opacity-90 text-white text-[10px] font-bold rounded-full transition-all shadow-2xs"
                                  >
                                    Pay Quote
                                  </button>
                                )}

                                {isConfirmed && (
                                  <button
                                    onClick={async () => {
                                      try {
                                        await api.downloadPaymentConfirmation(order.id);
                                      } catch (err: any) {
                                        alert(err.message || 'Failed to download receipt.');
                                      }
                                    }}
                                    className="px-3.5 py-2 bg-purple-primary hover:opacity-90 text-white text-[10px] font-bold rounded-full transition-all shadow-2xs"
                                    style={{
                                      background: 'linear-gradient(135deg, #9B4DE0 0%, #E978A7 100%)',
                                    }}
                                  >
                                    Receipt
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            )}

            {/* Tab: Order Timeline */}
            {activeTab === 'timeline' && (
              <div className="space-y-6 animate-fadeIn">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white border border-lilac rounded-3xl p-5" style={{ borderColor: '#F3D7FF' }}>
                  <div>
                    <h3 className="font-display text-sm font-bold text-purple-text uppercase tracking-wider">Production Milestone Steppers</h3>
                    <p className="text-[10px] text-purple-text/50 font-semibold mt-0.5">Track the status of all your custom orders</p>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-purple-text/50 uppercase tracking-wider">Filter:</span>
                    <select
                      value={timelineFilter}
                      onChange={(e) => setTimelineFilter(e.target.value as any)}
                      className="rounded-xl border border-lilac bg-white px-3 py-1.5 text-xs text-purple-text font-bold outline-none focus:border-purple-primary cursor-pointer"
                    >
                      <option value="ALL">All Orders</option>
                      <option value="ACTIVE">Active Orders</option>
                      <option value="COMPLETED">Completed Orders</option>
                      <option value="CANCELLED_REJECTED">Cancelled/Rejected</option>
                    </select>
                  </div>
                </div>

                {orders.length === 0 ? (
                  <div className="py-20 text-center border-2 border-dashed border-lilac rounded-3xl bg-white text-xs font-bold text-purple-text/45 uppercase">
                    No order timelines available yet.
                  </div>
                ) : (
                  <div className="space-y-6">
                    {(() => {
                      const sortedTimelineOrders = [...orders]
                        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                        .filter(o => {
                          if (timelineFilter === 'ACTIVE') {
                            return !['DELIVERED', 'REJECTED', 'CANCELLED'].includes(o.status);
                          }
                          if (timelineFilter === 'COMPLETED') {
                            return o.status === 'DELIVERED';
                          }
                          if (timelineFilter === 'CANCELLED_REJECTED') {
                            return o.status === 'REJECTED' || o.status === 'CANCELLED';
                          }
                          return true;
                        });

                      if (sortedTimelineOrders.length === 0) {
                        return (
                          <div className="py-12 text-center text-xs font-semibold text-purple-text/50">
                            No orders match the selected filter.
                          </div>
                        );
                      }

                      return sortedTimelineOrders.map(order => {
                        const isConfirmed = isPaymentConfirmed(order);
                        const isPendingVerification = order.paymentStatus === 'PENDING_VERIFICATION' || 
                          (order.paymentStatus === 'PENDING' && order.paymentType === 'BANK_TRANSFER' && order.paymentSlipUrl);
                        const isSlipRejected = order.paymentStatus === 'REJECTED' || order.payment?.status === 'REJECTED';
                        
                        return (
                          <div key={order.id} className="bg-white border rounded-[32px] p-6 space-y-6 shadow-2xs" style={{ borderColor: '#F3D7FF' }}>
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4" style={{ borderColor: '#F3D7FF' }}>
                              <div className="space-y-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-display font-extrabold text-sm text-purple-text">Order #{order.id.toUpperCase()}</span>
                                  <OrderStatusBadge status={order.status} />
                                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                    isConfirmed 
                                      ? 'bg-emerald-50 text-emerald-600 border-emerald-200' 
                                      : isSlipRejected
                                      ? 'bg-red-50 text-red-600 border-red-200'
                                      : 'bg-amber-50 text-amber-600 border-amber-200'
                                  }`}>
                                    Payment: {isConfirmed ? 'PAID' : (order.paymentStatus || 'PENDING')}
                                  </span>
                                </div>
                                <div className="text-[10px] font-semibold text-purple-text/50">
                                  Created: {new Date(order.createdAt).toLocaleDateString('en-GB')}
                                </div>
                              </div>
                              
                              <div className="sm:text-right">
                                <span className="text-[9px] font-bold text-purple-text/45 uppercase tracking-wide block">Total Price</span>
                                <span className="font-display font-extrabold text-purple-primary text-sm">
                                  {order.totalAmount > 0 ? `LKR ${order.totalAmount.toLocaleString()}` : 'Awaiting Review'}
                                </span>
                              </div>
                            </div>

                            <div className="space-y-2">
                              <div className="text-xs font-bold text-purple-text">
                                Item: {order.itemTitle || order.items[0]?.name || 'Custom Crochet Doll'}
                              </div>
                              {order.specialNotes && (
                                <div className="text-[10px] text-purple-text/75 italic bg-cream/10 p-2.5 rounded-lg border border-lilac/10">
                                  Special Requests: "{order.specialNotes}"
                                </div>
                              )}
                            </div>

                            {/* Warnings/Info Banners */}
                            {order.status === 'REJECTED' && (
                              <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 text-xs text-red-700 font-bold">
                                Order Rejected: {order.rejectReason || 'Custom constraints rejection.'}
                              </div>
                            )}

                            {order.status === 'CANCELLED' && (
                              <div className="bg-gray-50 border border-gray-200 rounded-xl p-3.5 text-xs text-gray-600 font-bold">
                                This order has been cancelled.
                              </div>
                            )}

                            {isPendingVerification && (
                              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-700 font-bold">
                                Payment slip uploaded. Waiting for admin verification.
                              </div>
                            )}

                            {isSlipRejected && (
                              <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 text-xs text-red-700 font-bold">
                                Payment slip rejected. Please upload again.
                              </div>
                            )}

                            {/* Stepper progress steps */}
                            <div className="relative pl-6 space-y-6 border-l-2 ml-4" style={{ borderColor: '#F3D7FF' }}>
                              {timelineMilestones.map((milestone) => {
                                const milestoneState = getMilestoneState(milestone.status, order);
                                
                                return (
                                  <div key={milestone.status} className="relative">
                                    {/* Circle bullet */}
                                    <div 
                                      className={`absolute -left-[31px] top-0 w-4.5 h-4.5 rounded-full border-2 transition-all flex items-center justify-center ${
                                        milestoneState === 'active'
                                          ? 'bg-purple-primary border-purple-primary animate-pulse'
                                          : milestoneState === 'completed'
                                          ? 'bg-[#E6FFEF] border-emerald-500 text-emerald-600'
                                          : 'bg-white border-lilac'
                                      }`}
                                    >
                                      {milestoneState === 'completed' && <span className="text-[7px] font-bold">✓</span>}
                                    </div>
                                    
                                    {/* Milestone detail */}
                                    <div className="pl-3.5 space-y-0.5">
                                      <h4 className={`text-xs font-bold ${
                                        milestoneState === 'active' ? 'text-purple-primary font-extrabold' : milestoneState === 'upcoming' ? 'text-purple-text/40' : 'text-purple-text'
                                      }`}>
                                        {milestone.label}
                                      </h4>
                                      <p className="text-[10px] text-purple-text/50 font-semibold leading-relaxed">
                                        {milestone.desc}
                                      </p>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      });
                    })()}
                  </div>
                )}
              </div>
            )}

            {/* Tab: Quotes Received */}
            {activeTab === 'quotes' && (
              <div className="space-y-4 animate-fadeIn">
                <h3 className="font-display text-sm font-bold text-purple-text uppercase tracking-wider px-1">Quotes Received</h3>
                
                {(() => {
                  const quoteStatuses = [
                    'QUOTE_SENT', 'PAYMENT_PENDING', 'PAYMENT_COMPLETED', 'CONFIRMED',
                    'PROCESSING', 'QUALITY_CHECK', 'READY_FOR_PICKUP', 'DISPATCHED', 'DELIVERED'
                  ];
                  const quoteOrders = [...orders]
                    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                    .filter(o => quoteStatuses.includes(o.status));

                  if (quoteOrders.length === 0) {
                    return (
                      <div className="py-20 text-center border-2 border-dashed border-lilac rounded-3xl bg-white text-xs font-bold text-purple-text/40 uppercase">
                        NO PENDING QUOTATIONS REGISTERED
                      </div>
                    );
                  }

                  return quoteOrders.map(quote => {
                    const isPaid = isPaymentConfirmed(quote);
                    return (
                      <div 
                        key={quote.id} 
                        className="bg-white border rounded-[28px] p-6 shadow-2xs space-y-4"
                        style={{ borderColor: '#F3D7FF' }}
                      >
                        <div className="flex justify-between items-center border-b pb-3" style={{ borderColor: '#F3D7FF' }}>
                          <div>
                            <span className="text-[9px] font-bold text-purple-text/45 uppercase tracking-wide block">Order reference</span>
                            <span className="font-display font-extrabold text-purple-text text-sm">#{quote.id.toUpperCase()}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-[9px] font-bold text-purple-text/45 uppercase tracking-wide block">Status</span>
                            <OrderStatusBadge status={quote.status} />
                          </div>
                        </div>

                        <div className="space-y-2 text-xs font-semibold text-purple-text/80 bg-cream/10 border p-4.5 rounded-2xl" style={{ borderColor: '#F3D7FF/50' }}>
                          <div className="text-sm font-bold text-purple-text mb-2">
                            Item: {quote.itemTitle || quote.items[0]?.name || 'Custom Crochet Doll'}
                          </div>
                          <div className="flex justify-between">
                            <span>Craft Item Base Price:</span>
                            <span>LKR {(quote.itemPrice || 0).toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Courier Delivery Charge:</span>
                            <span>LKR {(quote.deliveryCharge || 0).toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between border-t pt-2 mt-1.5 font-bold text-purple-primary text-sm">
                            <span>Total Amount Due:</span>
                            <span>LKR {quote.totalAmount.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between pt-1">
                            <span>Payment Status:</span>
                            <span className={`font-bold ${isPaid ? 'text-emerald-600' : 'text-amber-600'}`}>
                              {isPaid ? 'PAID' : (quote.paymentStatus || 'PENDING')}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-3 justify-between items-center pt-2">
                          <button
                            onClick={() => handleWhatsAppContact(`Hi Art of the Chain, I am writing to discuss Quote ID ${quote.id.toUpperCase()}`)}
                            className="px-4 py-2 bg-white border border-lilac hover:bg-lavender/35 text-purple-text text-[10px] font-bold rounded-full transition-colors cursor-pointer shadow-2xs"
                          >
                            Discuss in WhatsApp
                          </button>
                          
                          {quote.status === 'QUOTE_SENT' && !isPaid ? (
                            <button
                              onClick={() => {
                                setSelectedOrderId(quote.id);
                                setActiveTab('payments');
                              }}
                              className="px-6 py-2.5 bg-pink-accent hover:opacity-90 text-white text-xs font-bold rounded-full transition-all shadow-md cursor-pointer"
                            >
                              Pay Now / Bank Transfer
                            </button>
                          ) : isPaid ? (
                            <div className="flex items-center gap-3 flex-wrap">
                              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                                <CheckCircle className="h-4 w-4" /> Quote paid
                              </span>
                              <button
                                onClick={async () => {
                                  try {
                                    await api.downloadPaymentConfirmation(quote.id);
                                  } catch (err: any) {
                                    alert(err.message || 'Failed to download payment receipt.');
                                  }
                                }}
                                className="px-4 py-2 bg-purple-primary text-white text-[10px] font-bold rounded-full transition-colors cursor-pointer shadow-2xs hover:opacity-90 border border-purple-primary/20"
                                style={{
                                  background: 'linear-gradient(135deg, #9B4DE0 0%, #E978A7 100%)',
                                }}
                              >
                                Download Receipt
                              </button>
                            </div>
                          ) : null}
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>
            )}

            {/* Tab: Payments */}
            {activeTab === 'payments' && (
              <div className="bg-white border rounded-[32px] p-6 space-y-6 animate-fadeIn" style={{ borderColor: '#F3D7FF' }}>
                <div className="flex justify-between items-center border-b pb-3" style={{ borderColor: '#F3D7FF' }}>
                  <h3 className="font-display text-sm font-bold text-purple-text uppercase tracking-wider">
                    Order Payments
                  </h3>
                  {orders.length > 1 && (
                    <select
                      value={selectedOrderId || ''}
                      onChange={(e) => setSelectedOrderId(e.target.value)}
                      className="rounded-xl border border-lilac bg-white px-3 py-1.5 text-xs text-purple-text font-bold outline-none focus:border-purple-primary cursor-pointer"
                    >
                      {orders.map((o) => (
                        <option key={o.id} value={o.id}>
                          Order #{o.id.toUpperCase()} ({o.status})
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {!selectedOrder ? (
                  <p className="text-xs text-purple-text/40 font-bold text-center py-10 uppercase">Please select a quote to pay from My Orders list.</p>
                ) : isPaymentConfirmed(selectedOrder) ? (
                  <div className="py-8 text-center space-y-5">
                    <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-500 border border-emerald-200 flex items-center justify-center mx-auto">
                      <CheckCircle className="h-6 w-6" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-display font-extrabold text-purple-text text-sm uppercase tracking-wider">Payment Confirmed</h4>
                      <p className="text-xs text-purple-text/60">Thank you! Your payment has been received and verified.</p>
                    </div>
                    
                    <div className="bg-[#E6FFEF]/50 border border-emerald-100 rounded-2xl p-5 text-xs text-purple-text font-semibold space-y-2 max-w-md mx-auto text-left">
                      <div className="flex justify-between">
                        <span className="text-purple-text/50">Order Reference:</span>
                        <span className="font-bold">#{selectedOrder.id.toUpperCase()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-purple-text/50">Amount Paid:</span>
                        <span className="font-bold">LKR {selectedOrder.totalAmount.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-purple-text/50">Payment Method:</span>
                        <span className="font-bold">{selectedOrder.paymentType || 'ONLINE'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-purple-text/50">Payment Date:</span>
                        <span className="font-bold">
                          {selectedOrder.paymentVerifiedAt 
                            ? new Date(selectedOrder.paymentVerifiedAt).toLocaleDateString('en-GB')
                            : new Date(selectedOrder.updatedAt || selectedOrder.createdAt).toLocaleDateString('en-GB')}
                        </span>
                      </div>
                      {selectedOrder.paymentReceiptNumber && (
                        <div className="flex justify-between border-t pt-2 mt-1">
                          <span className="text-purple-text/50">Receipt Number:</span>
                          <span className="font-bold text-purple-primary">{selectedOrder.paymentReceiptNumber}</span>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={async () => {
                        try {
                          await api.downloadPaymentConfirmation(selectedOrder.id);
                        } catch (err: any) {
                          alert(err.message || 'Failed to download payment receipt.');
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-purple-primary text-white text-xs font-bold rounded-full transition-all shadow-md cursor-pointer hover:opacity-90 mx-auto"
                      style={{
                        background: 'linear-gradient(135deg, #9B4DE0 0%, #E978A7 100%)',
                      }}
                    >
                      Download Payment Confirmation
                    </button>
                  </div>
                ) : (selectedOrder.paymentStatus === 'PENDING_VERIFICATION' || 
                     (selectedOrder.paymentStatus === 'PENDING' && selectedOrder.paymentType === 'BANK_TRANSFER' && selectedOrder.paymentSlipUrl)) ? (
                  <div className="py-10 text-center space-y-4">
                    <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-500 border border-amber-200 flex items-center justify-center mx-auto animate-pulse">
                      <Clock className="h-6 w-6" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-display font-bold text-purple-text text-sm uppercase tracking-wider">Payment Verification Pending</h4>
                      <p className="text-xs text-purple-text/70">Payment slip uploaded. Waiting for admin verification.</p>
                      <p className="text-[10px] text-purple-text/50 pt-2">Order ID: #{selectedOrder.id.toUpperCase()}</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Rejected Warning if applicable */}
                    {(selectedOrder.paymentStatus === 'REJECTED' || selectedOrder.payment?.status === 'REJECTED') && (
                      <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-xs text-red-700 font-bold">
                        Payment slip rejected. Please upload again.
                      </div>
                    )}

                    {selectedOrder.status !== 'QUOTE_SENT' ? (
                      <div className="py-10 text-center space-y-2">
                        <p className="text-xs font-bold text-purple-text/45 uppercase">Payments can only be initiated when the order status is QUOTE_SENT.</p>
                        <p className="text-[10px] text-purple-text/50">Current Status: <b>{selectedOrder.status}</b></p>
                        <button onClick={() => setActiveTab('orders')} className="text-xs font-bold text-pink-accent hover:underline uppercase pt-2">View My Orders List</button>
                      </div>
                    ) : (
                      <>
                        {/* Pay quote info */}
                        <div className="bg-cream/15 border border-lilac rounded-2xl p-4.5 text-xs font-semibold text-purple-text/80 space-y-2">
                          <div className="text-[10px] font-bold text-purple-text/50 uppercase">Order ID: #{selectedOrder.id.toUpperCase()}</div>
                          <div className="flex justify-between">
                            <span>Item Price:</span>
                            <span>LKR {(selectedOrder.itemPrice || 0).toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Delivery:</span>
                            <span>LKR {(selectedOrder.deliveryCharge || 0).toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between border-t pt-2 font-bold text-purple-primary text-sm">
                            <span>Total:</span>
                            <span>LKR {selectedOrder.totalAmount.toLocaleString()}</span>
                          </div>
                        </div>

                        {/* Pay selector */}
                        <div className="flex gap-4 border-b pb-3" style={{ borderColor: '#F3D7FF' }}>
                          <label className="flex items-center gap-1.5 cursor-pointer text-xs font-bold">
                            <input 
                              type="radio" 
                              name="payMethod" 
                              checked={paymentType === 'ONLINE'} 
                              onChange={() => setPaymentType('ONLINE')}
                              className="accent-purple-primary"
                            />
                            <span>Pay Online (Mock Card)</span>
                          </label>
                          <label className="flex items-center gap-1.5 cursor-pointer text-xs font-bold">
                            <input 
                              type="radio" 
                              name="payMethod" 
                              checked={paymentType === 'BANK_TRANSFER'} 
                              onChange={() => setPaymentType('BANK_TRANSFER')}
                              className="accent-purple-primary"
                            />
                            <span>Bank Transfer Upload</span>
                          </label>
                        </div>

                        {/* Methods form */}
                        {paymentType === 'ONLINE' ? (
                          <div className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div>
                                <label className="block text-[9px] font-bold text-purple-text/50 uppercase tracking-wider mb-1">Card Number</label>
                                <input 
                                  type="text" 
                                  placeholder="4111 2222 3333 4444" 
                                  value={cardNumber}
                                  onChange={e => setCardNumber(e.target.value)}
                                  className="w-full rounded-xl border border-lilac bg-white p-3 text-xs text-purple-text font-bold outline-none focus:border-purple-primary"
                                />
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <div>
                                  <label className="block text-[9px] font-bold text-purple-text/50 uppercase tracking-wider mb-1">Expiry</label>
                                  <input 
                                    type="text" 
                                    placeholder="MM/YY" 
                                    value={cardExpiry}
                                    onChange={e => setCardExpiry(e.target.value)}
                                    className="w-full rounded-xl border border-lilac bg-white p-3 text-xs text-purple-text font-bold outline-none focus:border-purple-primary"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[9px] font-bold text-purple-text/50 uppercase tracking-wider mb-1">CVV</label>
                                  <input 
                                    type="password" 
                                    placeholder="123" 
                                    value={cardCvv}
                                    onChange={e => setCardCvv(e.target.value)}
                                    className="w-full rounded-xl border border-lilac bg-white p-3 text-xs text-purple-text font-bold outline-none focus:border-purple-primary"
                                  />
                                </div>
                              </div>
                            </div>

                            <button
                              onClick={() => handlePayConfirm(selectedOrder.id)}
                              disabled={isSubmittingPayment}
                              className="w-full py-3 bg-[#E978A7] hover:bg-[#d86292] text-white text-xs font-bold rounded-xl transition-all shadow-md cursor-pointer disabled:opacity-50"
                            >
                              {isSubmittingPayment ? 'Processing mock details...' : 'Confirm & Pay'}
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            <div className="bg-[#F5EAF8]/50 border border-lilac/30 p-4 rounded-xl text-xs space-y-1 leading-relaxed">
                              <div className="text-[9px] font-extrabold uppercase text-purple-primary tracking-wider mb-1">Direct Bank Details</div>
                              <div><b>Bank:</b> Seylan Bank PLC</div>
                              <div><b>Acc Name:</b> Art of the Chain (Pvt) Ltd</div>
                              <div><b>Acc Num:</b> 0120-13456789-001</div>
                              <div><b>Branch:</b> Head Office Colombo</div>
                            </div>

                            <div>
                              <label className="block text-[9px] font-bold text-purple-text/50 uppercase tracking-wider mb-1">Mock Slip Filename / Receipt ID</label>
                              <input 
                                type="text" 
                                placeholder="e.g. transfer-slip-june12.png" 
                                value={bankSlipUrl}
                                onChange={e => setBankSlipUrl(e.target.value)}
                                className="w-full rounded-xl border border-lilac bg-white p-3 text-xs text-purple-text font-bold outline-none focus:border-purple-primary"
                              />
                            </div>

                            <button
                              onClick={() => handlePayConfirm(selectedOrder.id)}
                              disabled={isSubmittingPayment}
                              className="w-full py-3 bg-[#E978A7] hover:bg-[#d86292] text-white text-xs font-bold rounded-xl transition-all shadow-md cursor-pointer disabled:opacity-50"
                            >
                              {isSubmittingPayment ? 'Submitting receipt slip...' : 'Confirm & Pay'}
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Tab: Notifications */}
            {activeTab === 'notifications' && (
              <div className="bg-white border rounded-[32px] p-6 space-y-4 animate-fadeIn" style={{ borderColor: '#F3D7FF' }}>
                <h3 className="font-display text-sm font-bold text-purple-text uppercase tracking-wider border-b pb-3" style={{ borderColor: '#F3D7FF' }}>
                  Notifications Log
                </h3>

                {dbNotifications.length === 0 ? (
                  <p className="text-xs text-purple-text/40 font-bold text-center py-8">No notifications yet.</p>
                ) : (
                  <div className="space-y-3">
                    {dbNotifications.map(n => (
                      <div 
                        key={n._id || n.id} 
                        className={`p-4.5 rounded-2xl border text-xs font-semibold text-purple-text flex justify-between items-center transition-all ${
                          n.read ? 'bg-cream/10 border-lilac/30' : 'bg-pink-light/10 border-pink-accent/25'
                        }`}
                        style={{ borderColor: '#F3D7FF/40' }}
                      >
                        <div>
                          <div className="font-bold text-purple-primary flex items-center gap-1.5">
                            {n.title}
                            {!n.read && (
                              <span className="h-1.5 w-1.5 rounded-full bg-pink-accent" />
                            )}
                          </div>
                          <p className="text-[10px] text-purple-text/70 mt-1 leading-relaxed">{n.message}</p>
                          {n.orderId && (
                            <span className="mt-1 text-[8px] bg-lavender/30 text-purple-primary px-2 py-0.5 rounded-md inline-block uppercase font-bold">
                              Order: #{n.orderId.toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div className="text-right flex-shrink-0 ml-4">
                          <span className="text-[8px] text-purple-text/40 font-bold uppercase block">Received</span>
                          <span className="text-[9px] font-bold text-purple-text/60 mt-0.5 block">{new Date(n.createdAt).toLocaleDateString()}</span>
                          <span className="text-[8px] text-purple-text/45 mt-0.5 block">{new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Tab: Profile */}
            {activeTab === 'profile' && (
              <div className="bg-white border rounded-[32px] p-6 space-y-6 animate-fadeIn" style={{ borderColor: '#F3D7FF' }}>
                <h3 className="font-display text-sm font-bold text-purple-text uppercase tracking-wider border-b pb-3" style={{ borderColor: '#F3D7FF' }}>
                  My Profile Details
                </h3>

                <div className="flex items-center gap-4.5 pb-2">
                  <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-pink-accent bg-[#FDEAF3] p-0.5 flex-shrink-0 flex items-center justify-center text-purple-text font-bold text-lg">
                    {user.name.split(' ').map(n => n.charAt(0)).join('')}
                  </div>
                  <div>
                    <h4 className="font-display font-extrabold text-purple-text text-base flex items-center gap-2">
                      {user.name}
                      <span className="px-2 py-0.5 bg-[#F5EAF8] text-purple-primary font-bold text-[9px] rounded-full uppercase border border-lilac/35">
                        Customer
                      </span>
                    </h4>
                    <p className="text-[10px] text-purple-text/50 font-semibold mt-0.5">{user.email}</p>
                  </div>
                </div>

                <div className="space-y-4 text-xs text-purple-text font-semibold pt-4 border-t border-lilac/30">
                  <div className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4 text-purple-primary/60 flex-shrink-0" />
                    <div>
                      <div className="text-[9px] font-bold text-purple-text/45 uppercase tracking-wider">Email Address</div>
                      <div className="text-purple-text/80 leading-none truncate max-w-[200px] mt-0.5">{user.email}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 text-purple-primary/60 flex-shrink-0" />
                    <div>
                      <div className="text-[9px] font-bold text-purple-text/45 uppercase tracking-wider">WhatsApp Number</div>
                      <div className="text-purple-text/80 leading-none mt-0.5">{orders.length > 0 ? orders[0].customerPhone : '+94 76 727 0603'}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <MapPin className="h-4 w-4 text-purple-primary/60 flex-shrink-0" />
                    <div>
                      <div className="text-[9px] font-bold text-purple-text/45 uppercase tracking-wider">Default District / Address</div>
                      <div className="text-purple-text/80 leading-relaxed mt-0.5">{orders.length > 0 ? orders[0].shippingAddress : 'No default address registered'}</div>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-4 flex gap-2.5" style={{ borderColor: '#F3D7FF' }}>
                  <button 
                    onClick={() => handleWhatsAppContact(`Hi Art of the Chain! I am logged in as customer ${user.name} and would like to ask a question.`)}
                    className="flex-1 py-2.5 rounded-xl border border-lilac text-xs font-bold text-purple-text hover:bg-lavender/35 transition-colors cursor-pointer flex items-center justify-center gap-1 shadow-sm"
                  >
                    <MessageSquare className="h-3.5 w-3.5 text-purple-primary" /> General Support Chat
                  </button>
                </div>
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
}
