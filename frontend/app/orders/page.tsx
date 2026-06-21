'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  ShoppingBag, Clock, CheckCircle, Sparkles, 
  ChevronRight, MessageSquare, ArrowRight, Heart, Calendar, 
  Mail, Inbox, Send
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { api } from '@/services/api';
import { Order, OrderStatus } from '@/types';
import OrderStatusBadge from '@/components/orders/OrderStatusBadge';
import { getWhatsAppLink } from '@/utils/whatsapp';

/* ── SVG Decorations (from Home Hero) ── */
const YarnBallSVG = () => (
  <svg viewBox="0 0 100 100" style={{ width: '68px', height: '68px' }} className="drop-shadow-md select-none pointer-events-none">
    <circle cx="50" cy="50" r="42" fill="#FDEAF3" stroke="#9B4DE0" strokeWidth="1.5" opacity="0.7" />
    <path d="M14,50 Q50,12 86,50" fill="none" stroke="#9B4DE0" strokeWidth="1.8" opacity="0.35" />
    <path d="M14,50 Q50,88 86,50" fill="none" stroke="#9B4DE0" strokeWidth="1.8" opacity="0.35" />
    <path d="M50,14 Q14,50 50,86" fill="none" stroke="#9B4DE0" strokeWidth="1.8" opacity="0.35" />
    <path d="M50,14 Q86,50 50,86" fill="none" stroke="#9B4DE0" strokeWidth="1.8" opacity="0.35" />
    <path d="M28,28 Q50,62 72,72" fill="none" stroke="#9B4DE0" strokeWidth="1.2" opacity="0.25" />
    <path d="M28,72 Q50,38 72,28" fill="none" stroke="#9B4DE0" strokeWidth="1.2" opacity="0.25" />
    <path d="M50,92 C60,110 30,115 42,128" fill="none" stroke="#9B4DE0" strokeWidth="1.5" opacity="0.35" />
  </svg>
);

const DottedYarnPath = () => (
  <svg
    viewBox="0 0 400 140"
    style={{
      position: 'absolute',
      left: '28%',
      top: '40%',
      width: '240px',
      height: '100px',
      opacity: 0.2,
      zIndex: 2,
      pointerEvents: 'none',
    }}
    fill="none"
  >
    <path
      d="M0,70 C60,10 120,130 200,60 C280,0 340,120 400,70"
      stroke="#9B4DE0"
      strokeWidth="2"
      strokeDasharray="6 6"
    />
  </svg>
);

const SparklesSVG = ({ size = 18, color = '#EFE3FF' }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color} className="block pointer-events-none select-none">
    <path d="M12 2L13.5 8.5L20 10L13.5 11.5L12 18L10.5 11.5L4 10L10.5 8.5Z" />
  </svg>
);

const FlowerDecorSVG = ({ size = 24, color = '#FDEAF3' }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className="block pointer-events-none select-none">
    <circle cx="12" cy="8" r="3.5" fill={color} stroke="#E978A7" strokeWidth="0.8" />
    <circle cx="8" cy="12" r="3.5" fill={color} stroke="#E978A7" strokeWidth="0.8" />
    <circle cx="16" cy="12" r="3.5" fill={color} stroke="#E978A7" strokeWidth="0.8" />
    <circle cx="12" cy="16" r="3.5" fill={color} stroke="#E978A7" strokeWidth="0.8" />
    <circle cx="12" cy="12" r="2" fill="#FFFFFF" stroke="#E978A7" strokeWidth="0.8" />
  </svg>
);

const HeartDecorSVG = ({ color = '#FDEAF3', size = 22 }: { color?: string; size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill={color} stroke="#E978A7" strokeWidth="1.5" className="inline-block vertical-middle pointer-events-none select-none">
    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
  </svg>
);

export default function OrdersPage() {
  const { user } = useAuth();
  const router = useRouter();
  
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  
  // Interactive UI filter and sort states
  const [filterTab, setFilterTab] = useState<'all' | 'active' | 'completed' | 'cancelled'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'price-high' | 'price-low'>('newest');

  // Payment processing states
  const [paymentMethod, setPaymentMethod] = useState<'ONLINE' | 'BANK_TRANSFER'>('ONLINE');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [bankSlipFile, setBankSlipFile] = useState<string | null>(null);
  const [isPaying, setIsPaying] = useState(false);

  const handlePaymentSubmit = async (orderId: string, fields: Partial<Order>) => {
    setIsPaying(true);
    try {
      await api.updateOrderDetails(orderId, fields);
      alert('Payment details updated successfully!');
      
      // Clear form inputs
      setCardNumber('');
      setCardExpiry('');
      setCardCvv('');
      setBankSlipFile(null);
      
      const data = await api.getOrders();
      setOrders(data);
    } catch (err) {
      console.error(err);
      alert('Failed to submit payment details.');
    } finally {
      setIsPaying(false);
    }
  };
  

  // Guard: Redirect guest to login and admin to /admin
  useEffect(() => {
    const savedUser = localStorage.getItem('aotc_user');
    if (!savedUser) {
      router.push('/login');
      return;
    }
    try {
      const parsed = JSON.parse(savedUser);
      if (parsed.role === 'admin') {
        router.push('/admin');
      }
    } catch (e) {}
  }, [router]);

  const fetchOrders = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await api.getOrders();
      setOrders(data);
 
      // Extract order ID from search query parameter if present
      const searchParams = new URLSearchParams(window.location.search);
      const idParam = searchParams.get('id');
      if (idParam) {
        setSelectedOrderId(idParam);
      } else if (data.length > 0) {
        setSelectedOrderId(data[0].id);
      }
 
      // Clear notifications on view
      const key = `aotc_user_seen_orders_${user.email}`;
      const seenOrderIds = data.map(o => `${o.id}-${o.status}`);
      localStorage.setItem(key, JSON.stringify(seenOrderIds));
    } catch (e) {
      console.error('Failed to fetch orders', e);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      const timer = setTimeout(() => {
        fetchOrders();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [user, fetchOrders]);

  const handleWhatsAppContact = (order: Order) => {
    const text = `Hi, I'm checking the status of my order ID ${order.id.toUpperCase()}. Name: ${order.customerName}.`;
    window.open(getWhatsAppLink(text), '_blank');
  };

  const handleGeneralWhatsAppContact = () => {
    const text = `Hi, I need help with my crochet order history. My Name: ${user?.name || 'Customer'}.`;
    window.open(getWhatsAppLink(text), '_blank');
  };

  // Find currently selected order
  const selectedOrder = orders.find(o => o.id === selectedOrderId) || orders[0] || null;

  // Stats Counters
  const totalOrdersCount = orders.length;
  const pendingOrdersCount = orders.filter(o => 
    ['PENDING_REVIEW', 'QUOTE_SENT', 'PAYMENT_PENDING', 'PAYMENT_COMPLETED', 'PROCESSING', 'QUALITY_CHECK', 'READY_FOR_PICKUP', 'DISPATCHED'].includes(o.status)
  ).length;
  const completedOrdersCount = orders.filter(o => o.status === 'DELIVERED').length;
  const customRequestsCount = orders.filter(o => 
    o.items.some(item => item.productId === 'p-custom' || item.name.includes('[Custom Request]'))
  ).length;

  // Filter & Sort Logic
  const filteredOrders = orders.filter(o => {
    if (filterTab === 'active') {
      return ['PENDING_REVIEW', 'QUOTE_SENT', 'PAYMENT_PENDING', 'PAYMENT_COMPLETED', 'PROCESSING', 'QUALITY_CHECK', 'READY_FOR_PICKUP', 'DISPATCHED'].includes(o.status);
    }
    if (filterTab === 'completed') {
      return o.status === 'DELIVERED';
    }
    if (filterTab === 'cancelled') {
      return ['CANCELLED', 'REJECTED'].includes(o.status);
    }
    return true;
  }).sort((a, b) => {
    if (sortBy === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    if (sortBy === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    if (sortBy === 'price-high') return b.totalAmount - a.totalAmount;
    if (sortBy === 'price-low') return a.totalAmount - b.totalAmount;
    return 0;
  });

  // Check if step is active in tracker stepper
  const isStepCompleted = (stepIndex: number, status: OrderStatus) => {
    if (stepIndex === 0) return true; // Placed (always complete)
    if (stepIndex === 1) {
      return status !== 'PENDING_REVIEW' && status !== 'CANCELLED' && status !== 'REJECTED';
    }
    if (stepIndex === 2) {
      return ['PROCESSING', 'QUALITY_CHECK', 'READY_FOR_PICKUP', 'DISPATCHED', 'DELIVERED'].includes(status);
    }
    if (stepIndex === 3) {
      return ['DISPATCHED', 'DELIVERED'].includes(status);
    }
    if (stepIndex === 4) {
      return status === 'DELIVERED';
    }
    return false;
  };

  // Stepper Labels and Dates
  const getStepDetails = (stepIndex: number, order: Order) => {
    const createdDate = new Date(order.createdAt);
    
    switch (stepIndex) {
      case 0:
        return {
          title: 'Order Placed',
          desc: "We've received your order details.",
          date: createdDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' ' + createdDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
      case 1:
        return {
          title: 'Confirmed',
          desc: 'Your request has been approved and registered.',
          date: order.status !== 'PENDING_REVIEW' ? 'Processed' : 'Awaiting approval'
        };
      case 2:
        return {
          title: 'In Progress',
          desc: 'We are crafting your items with care and love.',
          date: ['PROCESSING', 'QUALITY_CHECK', 'READY_FOR_PICKUP', 'DISPATCHED', 'DELIVERED'].includes(order.status) ? 'Stitching' : 'In queue'
        };
      case 3:
        return {
          title: 'Ready to Ship',
          desc: 'Your order is completed and preparing for transit.',
          date: ['DISPATCHED', 'DELIVERED'].includes(order.status) ? 'Packed' : 'Pending packaging'
        };
      case 4:
        return {
          title: 'Delivered',
          desc: 'Your handcrafted parcel has reached its home.',
          date: order.status === 'DELIVERED' ? 'Arrived' : 'Shipping track'
        };
      default:
        return { title: '', desc: '', date: '' };
    }
  };

  // Mock list of custom commissions for the carousel
  const mockCustomCommissions = [
    {
      id: 'cc-1',
      name: 'Custom Doll Commission',
      status: 'QUOTED',
      requestedDate: '12 Jun, 2026',
      notes: 'Doctor theme crochet doll with stethoscope & white lab coat',
      imageUrl: '/products/hero-graduation-doll.png'
    },
    {
      id: 'cc-2',
      name: 'Flower Pot Bouquet',
      status: 'IN_PROGRESS',
      requestedDate: '10 Jun, 2026',
      notes: 'Custom pastel pink & lavender daisy bouquet for birthday',
      imageUrl: '/products/flower-bouquet.jpeg'
    },
    {
      id: 'cc-3',
      name: 'Name Keychain Tag',
      status: 'COMPLETED',
      requestedDate: '05 Jun, 2026',
      notes: 'Bunny keychain with customized name tag "Emily"',
      imageUrl: '/products/bunny-carrot-keychain.jpeg'
    }
  ];

  if (!user) {
    return (
      <div className="bg-white min-h-screen flex items-center justify-center">
        <div className="text-center font-display font-extrabold text-[22px] text-brand-text-primary">
          Checking authorization...
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen py-10 px-4 sm:px-6 md:py-16 text-brand-text-primary selection:bg-brand-hero selection:text-brand-text-primary">
      <div className="max-w-6xl mx-auto space-y-12 sm:space-y-16">
        
        {/* Header Hero Banner (Homepage Styled) */}
        <div 
          className="relative overflow-hidden rounded-[32px] p-6 sm:p-10 md:p-14 border border-brand-border flex flex-col md:flex-row justify-between items-stretch gap-8 shadow-[0_8px_30px_rgba(234,218,245,0.25)]"
          style={{
            background: 'linear-gradient(140deg, #FFFFFF 0%, #F5EAF8 30%, #EFE3FF 65%, #FFFFFF 100%)',
          }}
        >
          {/* Background Blobs */}
          <div style={{ position: 'absolute', top: '-100px', left: '-100px', width: '300px', height: '300px', background: 'radial-gradient(circle, rgba(253,234,243,0.6) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', bottom: '-60px', right: '60px', width: '300px', height: '300px', background: 'radial-gradient(circle, rgba(239,227,255,0.5) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />

          {/* Dotted Yarn Paths & Sparkles */}
          <DottedYarnPath />
          <div className="absolute top-6 left-1/4 text-brand-accent-pink/35 animate-soft-float">
            <SparklesSVG size={22} color="#E978A7" />
          </div>
          <div className="absolute bottom-8 right-1/3 text-brand-text-primary/20 animate-soft-float" style={{ animationDelay: '1s' }}>
            <FlowerDecorSVG size={24} color="#FDEAF3" />
          </div>
          <div className="absolute top-1/2 left-[10%] text-brand-text-primary/20 animate-soft-float" style={{ animationDelay: '1.5s' }}>
            <HeartDecorSVG size={20} color="#FDEAF3" />
          </div>

          {/* Yarn Ball at Junction */}
          <div className="absolute right-[45%] top-[15%] hidden md:block animate-soft-float" style={{ animationDelay: '0.5s' }}>
            <YarnBallSVG />
          </div>

          {/* Hero Left Content */}
          <div className="flex-1 flex flex-col justify-center space-y-6 relative z-10 max-w-xl">
            <div className="inline-flex items-center gap-2 bg-white/70 border border-brand-border px-4 py-1.5 rounded-full text-[14px] font-bold text-brand-text-primary shadow-2xs self-start">
              <ShoppingBag className="h-4 w-4 text-brand-accent-pink" />
              <span>My orders and creations</span>
            </div>
            
            <h1 className="font-display font-extrabold text-[30px] sm:text-[38px] lg:text-[48px] text-brand-text-primary leading-[1.1] tracking-tight">
              Order History &amp;<br />
              <span className="font-sans font-extrabold text-[30px] sm:text-[38px] lg:text-[48px] text-brand-accent-pink inline-flex items-center gap-2">
                Tracking Details
                <HeartDecorSVG color="#FDEAF3" size={32} />
              </span>
            </h1>
            
            <p className="text-[17px] leading-relaxed text-brand-text-secondary font-medium max-w-md">
              Follow your handmade crochet items as we craft them step-by-step. Review estimated delivery windows, whatsapp coordinator receipts, and view custom commission queues.
            </p>
            
            <div className="pt-2 flex flex-wrap gap-3">
              <Link 
                href="/shop" 
                className="px-6 py-3.5 bg-brand-btn-primary hover:bg-brand-btn-hover text-white text-[17px] font-bold rounded-full hover:scale-105 active:scale-95 transition-all shadow-[0_6px_20px_rgba(155,77,224,0.25)] flex items-center gap-2 cursor-pointer"
              >
                <ShoppingBag className="h-4.5 w-4.5" />
                Browse shop
              </Link>
              <Link 
                href="/custom-order" 
                className="px-6 py-3.5 bg-white border border-brand-border text-brand-text-primary text-[17px] font-bold rounded-full hover:bg-brand-hero transition-all hover:scale-105 active:scale-95 shadow-2xs flex items-center gap-2 cursor-pointer"
              >
                <Heart className="h-4.5 w-4.5 text-brand-accent-pink" />
                Custom request
              </Link>
            </div>
          </div>

          {/* Hero Right image (Scalloped Blob design like Homepage) */}
          <div className="w-full md:w-[40%] flex items-center justify-center relative min-h-[260px] md:min-h-0">
            <div 
              className="absolute inset-0 bg-gradient-to-tr from-white/50 to-[#F5EAF8]/40 z-0"
              style={{ borderRadius: '55% 45% 50% 50% / 60% 55% 45% 40%' }}
            />
            <div 
              className="relative z-10 w-full h-[280px] sm:h-[320px] md:h-[360px] max-w-[320px] md:max-w-none shadow-[0_20px_50px_rgba(155,77,224,0.12)] border-2 border-white overflow-hidden transition-all hover:scale-[1.02]"
              style={{
                borderRadius: '48% 52% 44% 56% / 56% 48% 52% 44%',
              }}
            >
              <img 
                src="/products/gift-bouquet-set.jpeg" 
                alt="Luxury crochet crafts collection" 
                className="h-full w-full object-cover object-center"
                onError={(e) => { (e.target as HTMLImageElement).src = '/products/pink-dress-doll.jpeg'; }}
              />
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {[
            {
              label: 'Total orders',
              value: totalOrdersCount,
              desc: 'All time creations',
              icon: ShoppingBag,
              bg: '#F5EAF8',
              iconColor: '#9B4DE0'
            },
            {
              label: 'Pending orders',
              value: pendingOrdersCount,
              desc: 'Awaiting hand knitting',
              icon: Clock,
              bg: '#FFF2CC',
              iconColor: '#B7791F'
            },
            {
              label: 'Completed orders',
              value: completedOrdersCount,
              desc: 'Successfully arrived',
              icon: CheckCircle,
              bg: '#E6FFEF',
              iconColor: '#1F8A5B'
            },
            {
              label: 'Custom requests',
              value: customRequestsCount,
              desc: 'Active custom quotes',
              icon: Sparkles,
              bg: '#FDEAF3',
              iconColor: '#E978A7'
            }
          ].map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div 
                key={idx}
                className="bg-brand-card border border-brand-border rounded-[28px] p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-4 shadow-[0_6px_24px_rgba(234,218,245,0.18)] hover:shadow-[0_12px_36px_rgba(234,218,245,0.25)] transition-all hover:-translate-y-1"
              >
                <div 
                  className="w-14 h-14 sm:w-16 sm:h-16 rounded-[20px] flex items-center justify-center flex-shrink-0 border border-brand-border/40"
                  style={{ backgroundColor: stat.bg, color: stat.iconColor }}
                >
                  <Icon className="h-7 w-7" />
                </div>
                <div className="space-y-1">
                  <div className="text-[14px] font-bold text-brand-text-secondary uppercase tracking-wider">{stat.label}</div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-brand-text-primary leading-none">{stat.value}</div>
                  <div className="text-[14px] font-semibold text-brand-text-secondary/60">{stat.desc}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Filter & Sort Toolbar */}
        <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-6 bg-brand-card border border-brand-border p-5 rounded-[24px] shadow-[0_6px_24px_rgba(234,218,245,0.12)]">
          <div className="flex flex-wrap gap-2.5">
            {[
              { id: 'all', label: 'All orders' },
              { id: 'active', label: 'Active orders' },
              { id: 'completed', label: 'Completed orders' },
              { id: 'cancelled', label: 'Cancelled orders' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setFilterTab(tab.id as 'all' | 'active' | 'completed' | 'cancelled');
                }}
                className={`px-5 py-3 rounded-full text-[15px] font-bold transition-all cursor-pointer ${
                  filterTab === tab.id 
                    ? 'bg-brand-btn-primary text-white shadow-[0_4px_14px_rgba(155,77,224,0.3)] hover:bg-brand-btn-hover' 
                    : 'bg-white border border-brand-border text-brand-text-primary hover:bg-brand-hero'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          
          <div className="flex items-center gap-3 justify-between md:justify-end border-t md:border-t-0 pt-4 md:pt-0 border-brand-border">
            <span className="text-[14px] font-bold text-brand-text-secondary uppercase tracking-wider">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest' | 'price-high' | 'price-low')}
              className="bg-brand-card border border-brand-border rounded-full px-5 py-3 text-[15px] font-bold text-brand-text-primary outline-none focus:border-brand-btn-primary focus:ring-1 focus:ring-brand-btn-primary cursor-pointer shadow-2xs min-w-[170px]"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="price-high">Price: High to low</option>
              <option value="price-low">Price: Low to high</option>
            </select>
          </div>
        </div>

        {/* Split-pane Main View (Desktop split, tablet/mobile stacked) */}
        {loading ? (
          <div className="flex h-96 items-center justify-center bg-brand-card rounded-[32px] border border-brand-border shadow-[0_6px_24px_rgba(234,218,245,0.12)]">
            <div className="flex flex-col items-center gap-4">
              <div className="animate-spin h-10 w-10 border-4 border-brand-btn-primary border-t-transparent rounded-full" />
              <span className="text-[15px] font-bold text-brand-text-secondary tracking-wide uppercase">Retrieving your orders...</span>
            </div>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-20 bg-brand-card rounded-[32px] border border-brand-border shadow-[0_8px_30px_rgba(234,218,245,0.15)] space-y-6">
            <Inbox className="h-16 w-16 mx-auto text-brand-text-secondary/35" />
            <h3 className="font-display text-[22px] font-bold text-brand-text-primary">No orders registered to your email</h3>
            <p className="text-[17px] font-medium text-brand-text-secondary/70 max-w-md mx-auto leading-relaxed">
              Discover cute hand-knitted creations and custom gift dolls in our shop collection.
            </p>
            <Link 
              href="/shop" 
              className="inline-block px-8 py-3.5 bg-brand-btn-primary hover:bg-brand-btn-hover text-white text-[15px] font-bold rounded-full hover:scale-105 transition-all shadow-[0_4px_14px_rgba(155,77,224,0.3)] cursor-pointer"
            >
              Browse catalog
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Column: Orders list (5/12 width on desktop) */}
            <div className="lg:col-span-5 space-y-4">
              <div className="text-[14px] font-bold text-brand-text-secondary uppercase tracking-wider px-2">
                Showing {filteredOrders.length} order{filteredOrders.length !== 1 ? 's' : ''}
              </div>
              
              <div className="space-y-4 max-h-[700px] overflow-y-auto pr-2 scrollbar-thin">
                {filteredOrders.map(order => {
                  const isSelected = selectedOrderId === order.id;
                  const firstItem = order.items[0];
                  const totalQty = order.items.reduce((acc, item) => acc + item.quantity, 0);
                  const thumbnail = firstItem?.imageUrl || '/products/pink-dress-doll.jpeg';
                  
                  return (
                    <div 
                      key={order.id}
                      onClick={() => {
                        setSelectedOrderId(order.id);
                      }}
                      className={`p-6 rounded-[24px] border transition-all cursor-pointer flex justify-between items-center gap-4 relative overflow-hidden group shadow-[0_4px_16px_rgba(234,218,245,0.1)] ${
                        isSelected 
                          ? 'bg-gradient-to-r from-brand-hero/35 to-lavender/40 border-brand-btn-primary ring-1 ring-brand-btn-primary' 
                          : 'bg-brand-card border-brand-border/60 hover:border-brand-btn-primary/45 hover:shadow-[0_8px_24px_rgba(234,218,245,0.2)]'
                      }`}
                    >
                      {/* Active indicator bar */}
                      {isSelected && (
                        <div className="absolute left-0 top-0 bottom-0 w-[5px] bg-brand-btn-primary" />
                      )}
                      
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="h-20 w-20 rounded-[18px] overflow-hidden border border-brand-border/50 flex-shrink-0 bg-brand-hero/20 shadow-2xs relative">
                          <img 
                            src={thumbnail} 
                            alt="Product preview" 
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            onError={(e) => { (e.target as HTMLImageElement).src = '/products/pink-dress-doll.jpeg'; }}
                          />
                        </div>
                        <div className="min-w-0 space-y-1.5">
                          <div className="flex items-center gap-2.5 flex-wrap">
                            <span className="font-display font-extrabold text-brand-text-primary text-[17px] tracking-tight">
                              {order.id.toUpperCase()}
                            </span>
                            <OrderStatusBadge status={order.status} />
                          </div>
                          
                          <div className="text-[15px] text-brand-text-secondary font-bold truncate max-w-[200px]">
                            {firstItem?.name} {totalQty > 1 ? `+ ${totalQty - 1} items` : ''}
                          </div>
                          
                          <div className="text-[14px] font-semibold text-brand-text-secondary/65">
                            Placed {new Date(order.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        <div className="text-right">
                          <div className="font-display font-extrabold text-brand-btn-primary text-[17px]">
                            LKR {order.totalAmount.toLocaleString()}
                          </div>
                          <div className="text-[14px] font-semibold text-brand-text-secondary/50">
                            {totalQty} item{totalQty !== 1 ? 's' : ''}
                          </div>
                        </div>
                        <ChevronRight className="h-5 w-5 text-brand-text-secondary/40 group-hover:text-brand-btn-primary transition-colors ml-1" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Premium tracking panel (7/12 width on desktop) */}
            <div className="lg:col-span-7 bg-brand-card border border-brand-border rounded-[32px] p-6 sm:p-8 shadow-[0_8px_30px_rgba(234,218,245,0.15)] space-y-8">
              {selectedOrder ? (
                <>
                  {/* Selected order summary block */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b pb-6 gap-4 border-brand-border">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3.5 flex-wrap">
                        <h2 className="font-display text-[22px] font-extrabold text-brand-text-primary">
                          {selectedOrder.id.toUpperCase()}
                        </h2>
                        <OrderStatusBadge status={selectedOrder.status} />
                      </div>
                      <p className="text-[14px] font-semibold text-brand-text-secondary/65">
                        Placed on {new Date(selectedOrder.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })} at {new Date(selectedOrder.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    
                    <button
                      onClick={() => handleWhatsAppContact(selectedOrder)}
                      className="px-5 py-3 rounded-full border text-[15px] font-bold transition-all text-[#25D366] bg-[#25D366]/5 border-[#25D366]/20 cursor-pointer hover:bg-[#25D366]/10 flex items-center gap-2 shadow-2xs self-stretch sm:self-auto justify-center"
                    >
                      <MessageSquare className="h-4.5 w-4.5" />
                      <span>Contact coordinator</span>
                    </button>
                  </div>

                  {/* Delivery Stamp Box */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-white border border-brand-border/60 rounded-[24px] p-6 text-[15px] relative overflow-hidden">
                    <div className="absolute right-[-10px] top-[-10px] text-brand-accent-pink/5 select-none pointer-events-none transform rotate-12">
                      <ShoppingBag className="h-32 w-32" />
                    </div>
                    
                    <div className="space-y-2 relative z-10">
                      <div className="text-[14px] font-bold text-brand-text-secondary uppercase tracking-wider flex items-center gap-1.5">
                        <Calendar className="h-4 w-4 text-brand-accent-pink" />
                        Estimated delivery
                      </div>
                      <div className="text-brand-text-primary text-[17px] sm:text-[18px] font-extrabold leading-tight">
                        {new Date(new Date(selectedOrder.createdAt).getTime() + 6 * 24 * 60 * 60 * 1000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                        {' – '}
                        {new Date(new Date(selectedOrder.createdAt).getTime() + 9 * 24 * 60 * 60 * 1000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </div>
                    </div>
                    
                    <div className="space-y-2 sm:border-l sm:pl-6 border-brand-border/60 relative z-10">
                      <div className="text-[14px] font-bold text-brand-text-secondary uppercase tracking-wider">
                        {selectedOrder.totalAmount === 0 ? 'Total amount due' : (selectedOrder.paymentType ? 'Total amount paid' : 'Total amount due')}
                      </div>
                      <div className="text-brand-btn-primary text-[18px] font-extrabold leading-tight">
                        {selectedOrder.totalAmount === 0 ? 'Awaiting Quote' : `LKR ${selectedOrder.totalAmount.toLocaleString()}`}
                      </div>
                      <div className="text-[11px] font-bold">
                        {selectedOrder.totalAmount === 0 ? (
                          <span className="text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-100 uppercase">Reviewing specs</span>
                        ) : selectedOrder.paymentType ? (
                          selectedOrder.paymentType === 'ONLINE' ? (
                            <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 uppercase">Paid Online ✓</span>
                          ) : (
                            selectedOrder.paymentVerified ? (
                              <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 uppercase">Slip Verified ✓</span>
                            ) : (
                              <span className="text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-100 uppercase font-semibold">Slip Submitted (Pending Review)</span>
                            )
                          )
                        ) : (
                          <span className="text-rose-500 bg-rose-50 px-2 py-0.5 rounded border border-rose-100 uppercase">Awaiting Payment</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Interactive Payment Callout */}
                  {selectedOrder.totalAmount > 0 && !selectedOrder.paymentType && (
                    <div className="bg-white border-2 border-brand-border rounded-[28px] p-6 shadow-xs space-y-4">
                      <div className="flex items-center gap-2 border-b pb-3" style={{ borderColor: '#F3D7FF' }}>
                        <span className="text-brand-text-primary font-bold text-[15px]">Complete Order Payment</span>
                      </div>
                      
                      <div className="flex gap-4">
                        <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-brand-text-primary">
                          <input 
                            type="radio" 
                            name="paymentMethod" 
                            checked={paymentMethod === 'ONLINE'} 
                            onChange={() => setPaymentMethod('ONLINE')}
                            className="accent-purple-primary"
                          />
                          <span>Pay Online (Mock Card)</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-brand-text-primary">
                          <input 
                            type="radio" 
                            name="paymentMethod" 
                            checked={paymentMethod === 'BANK_TRANSFER'} 
                            onChange={() => setPaymentMethod('BANK_TRANSFER')}
                            className="accent-purple-primary"
                          />
                          <span>Bank Transfer</span>
                        </label>
                      </div>

                      {paymentMethod === 'ONLINE' ? (
                        <div className="space-y-3 pt-2">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[10px] font-bold text-brand-text-secondary uppercase tracking-wider mb-1">Card Number</label>
                              <input 
                                type="text" 
                                placeholder="4111 2222 3333 4444" 
                                value={cardNumber}
                                onChange={e => setCardNumber(e.target.value)}
                                className="w-full rounded-xl border border-brand-border bg-white p-2.5 text-xs text-brand-text-primary font-semibold outline-none focus:border-brand-btn-primary"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="block text-[10px] font-bold text-brand-text-secondary uppercase tracking-wider mb-1">Expiry</label>
                                <input 
                                  type="text" 
                                  placeholder="MM/YY" 
                                  value={cardExpiry}
                                  onChange={e => setCardExpiry(e.target.value)}
                                  className="w-full rounded-xl border border-brand-border bg-white p-2.5 text-xs text-brand-text-primary font-semibold outline-none focus:border-brand-btn-primary"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] font-bold text-brand-text-secondary uppercase tracking-wider mb-1">CVV</label>
                                <input 
                                  type="text" 
                                  placeholder="123" 
                                  value={cardCvv}
                                  onChange={e => setCardCvv(e.target.value)}
                                  className="w-full rounded-xl border border-brand-border bg-white p-2.5 text-xs text-brand-text-primary font-semibold outline-none focus:border-brand-btn-primary"
                                />
                              </div>
                            </div>
                          </div>
                          
                          <button
                            onClick={async () => {
                              if (!cardNumber || !cardExpiry || !cardCvv) {
                                alert('Please fill out card details.');
                                return;
                              }
                              setIsPaying(true);
                              try {
                                const res = await api.payOrder(selectedOrder.id);
                                if (res.url) {
                                  window.location.href = res.url;
                                } else {
                                  throw new Error('No payment URL returned from Stripe.');
                                }
                              } catch (err: any) {
                                console.error(err);
                                alert(err.message || 'Failed to process payment.');
                              } finally {
                                setIsPaying(false);
                              }
                            }}
                            disabled={isPaying}
                            className="w-full py-3 bg-brand-btn-primary text-white font-bold text-xs rounded-full hover:bg-brand-btn-hover transition-colors shadow-xs cursor-pointer"
                          >
                            {isPaying ? 'Processing Payment...' : `Pay LKR ${selectedOrder.totalAmount.toLocaleString()} Now`}
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-4 pt-2">
                          <div className="bg-brand-hero/40 border border-brand-border p-4 rounded-2xl space-y-1.5 text-xs text-brand-text-primary">
                            <div className="font-bold uppercase tracking-wider text-[10px] text-brand-text-secondary">Direct Bank Transfer Details</div>
                            <div><b>Bank:</b> Seylan Bank PLC</div>
                            <div><b>Account Name:</b> Art of the Chain (Pvt) Ltd</div>
                            <div><b>Account Number:</b> 0120-13456789-001</div>
                            <div><b>Branch:</b> Colombo Head Office</div>
                            <div className="text-[10px] text-pink-accent italic pt-1 font-semibold">Please upload bank transfer receipt screenshot below.</div>
                          </div>
                          
                          <div className="space-y-2">
                            <label className="block text-[10px] font-bold text-brand-text-secondary uppercase tracking-wider">Upload Bank Slip</label>
                            <div className="flex items-center gap-3">
                              <label className="flex items-center justify-center px-4 py-2 border border-dashed border-brand-border rounded-xl bg-white cursor-pointer hover:bg-brand-hero/20 transition-colors text-xs font-bold text-brand-text-primary">
                                <span>Choose file</span>
                                <input 
                                  type="file" 
                                  className="hidden" 
                                  accept="image/*"
                                  onChange={(e) => {
                                    if (e.target.files && e.target.files[0]) {
                                      setBankSlipFile(e.target.files[0].name);
                                    }
                                  }}
                                />
                              </label>
                              <span className="text-xs text-brand-text-secondary font-bold">
                                {bankSlipFile || 'No file selected'}
                              </span>
                            </div>
                          </div>

                          <button
                            onClick={() => {
                              if (!bankSlipFile) {
                                alert('Please upload a bank receipt image/screenshot.');
                                  return;
                              }
                              handlePaymentSubmit(selectedOrder.id, {
                                paymentType: 'BANK_TRANSFER',
                                paymentSlipUrl: bankSlipFile,
                                paymentVerified: false,
                                status: 'PAYMENT_PENDING'
                              });
                            }}
                            disabled={isPaying}
                            className="w-full py-3 bg-brand-btn-primary text-white font-bold text-xs rounded-full hover:bg-brand-btn-hover transition-colors shadow-xs cursor-pointer"
                          >
                            {isPaying ? 'Submitting Receipt...' : 'Submit Bank Slip'}
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Download Payment Confirmation Receipt */}
                  {(selectedOrder.paymentStatus === 'PAID' || 
                    selectedOrder.paymentVerified === true ||
                    selectedOrder.status === 'PAYMENT_COMPLETED' || 
                    ['CONFIRMED', 'PROCESSING', 'QUALITY_CHECK', 'READY_FOR_PICKUP', 'DISPATCHED', 'DELIVERED'].includes(selectedOrder.status)) && (
                    <div className="bg-white border-2 border-brand-border rounded-[28px] p-6 shadow-xs flex flex-col sm:flex-row justify-between items-center gap-4">
                      <div className="space-y-1">
                        <h4 className="text-brand-text-primary font-bold text-[15px]">Payment Confirmation Receipt</h4>
                        <p className="text-xs text-brand-text-secondary">Your payment has been successfully confirmed. You can download the receipt for your records.</p>
                      </div>
                      <button
                        onClick={async () => {
                          try {
                            await api.downloadPaymentConfirmation(selectedOrder.id);
                          } catch (err: any) {
                            alert(err.message || 'Failed to download payment receipt.');
                          }
                        }}
                        className="px-6 py-3.5 bg-brand-btn-primary hover:bg-brand-btn-hover text-white text-[15px] font-bold rounded-full transition-all hover:scale-105 cursor-pointer shadow-2xs whitespace-nowrap self-stretch sm:self-auto text-center"
                      >
                        Download Payment Confirmation
                      </button>
                    </div>
                  )}

                  {/* Vertical Tracking Stepper */}
                  <div className="space-y-6">
                    <div className="flex justify-between items-center border-b pb-3 border-brand-border">
                      <h4 className="text-[14px] font-bold text-brand-text-secondary uppercase tracking-wider">
                        Crafting &amp; Shipping progress
                      </h4>
                      <span className="text-[14px] font-semibold text-brand-accent-pink italic">
                        We&apos;ll keep you updated every step of the way.
                      </span>
                    </div>
                    
                    <div className="relative pl-8 space-y-8 py-2">
                      {/* Connecting vertical line */}
                      <div className="absolute left-[15px] top-4 bottom-4 w-[2px] bg-brand-border z-0" />

                      {[0, 1, 2, 3, 4].map((stepIdx) => {
                        const stepDone = isStepCompleted(stepIdx, selectedOrder.status);
                        const stepInfo = getStepDetails(stepIdx, selectedOrder);
                        const isCurrent = (stepIdx === 0 && selectedOrder.status === 'PENDING_REVIEW') || 
                                          (stepIdx === 1 && selectedOrder.status === 'PAYMENT_COMPLETED') ||
                                          (stepIdx === 2 && ['PROCESSING', 'QUALITY_CHECK', 'READY_FOR_PICKUP'].includes(selectedOrder.status)) ||
                                          (stepIdx === 3 && selectedOrder.status === 'DISPATCHED') ||
                                          (stepIdx === 4 && selectedOrder.status === 'DELIVERED');

                        return (
                          <div key={stepIdx} className={`relative flex gap-5 items-start z-10 transition-all duration-300 ${
                            stepDone ? 'opacity-100' : 'opacity-40'
                          }`}>
                            {/* Stepper node circle */}
                            <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-[14px] font-bold absolute left-[-42px] top-0 shadow-2xs transition-all duration-300 ${
                              isCurrent 
                                ? 'bg-brand-accent-pink border-brand-accent-pink text-white scale-110 animate-pulse ring-4 ring-brand-accent-pink/15'
                                : stepDone 
                                  ? 'bg-brand-btn-primary border-brand-btn-primary text-white' 
                                  : 'bg-white border-brand-border text-brand-text-secondary/50'
                            }`}>
                              {stepDone ? '✓' : stepIdx + 1}
                            </div>
                            
                            <div className="space-y-1 min-w-0">
                              <h5 className={`text-[17px] font-extrabold tracking-tight ${isCurrent ? 'text-brand-accent-pink' : 'text-brand-text-primary'}`}>
                                {stepInfo.title}
                              </h5>
                              <p className="text-[17px] font-medium text-brand-text-secondary/80 leading-relaxed max-w-xl">
                                {stepInfo.desc}
                              </p>
                              <div className="text-[14px] font-bold text-brand-btn-primary">
                                {stepInfo.date}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Microcopy Notification Alert Card */}
                  <div className="bg-brand-hero/40 border border-brand-border/80 rounded-[24px] p-6 flex items-start sm:items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-2xs flex-shrink-0 text-brand-accent-pink">
                      <Send className="h-5 w-5" />
                    </div>
                    <div className="space-y-1">
                      <h5 className="text-[15px] font-bold text-brand-text-primary">Instant updates on request</h5>
                      <p className="text-[14px] font-semibold text-brand-text-secondary leading-normal">
                        Every crochet item is handcrafted. You will receive progress notifications via email and direct coordinates via WhatsApp.
                      </p>
                    </div>
                  </div>

                  {/* Order items itemization details */}
                  <div className="border-t pt-6 border-brand-border space-y-4">
                    <h5 className="text-[14px] font-bold text-brand-text-secondary uppercase tracking-wider">Items in this order</h5>
                    <div className="space-y-4">
                      {selectedOrder.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center gap-4 text-[15px] font-semibold bg-white/45 p-4 rounded-[18px] border border-brand-border/30 hover:border-brand-border transition-colors">
                          <div className="flex items-center gap-4 min-w-0">
                            <img 
                              src={item.imageUrl || '/products/pink-dress-doll.jpeg'} 
                              alt={item.name} 
                              className="h-16 w-16 rounded-[12px] object-cover border border-brand-border/50 flex-shrink-0 bg-white"
                              onError={(e) => { (e.target as HTMLImageElement).src = '/products/pink-dress-doll.jpeg'; }}
                            />
                            <div className="min-w-0 space-y-0.5">
                              <div className="text-brand-text-primary font-bold truncate">{item.name}</div>
                              {item.customizationNotes && (
                                <div className="text-[14px] text-brand-text-secondary/70 italic max-w-sm truncate">
                                  Notes: {item.customizationNotes}
                                </div>
                              )}
                            </div>
                          </div>
                          
                          <div className="text-right flex-shrink-0">
                            <div className="text-brand-text-secondary/60 font-semibold">Qty {item.quantity}</div>
                            <div className="text-brand-btn-primary font-extrabold text-[17px]">
                              LKR {(item.price * item.quantity).toLocaleString()}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Shipping Address block */}
                  <div className="border-t pt-6 border-brand-border grid grid-cols-1 sm:grid-cols-2 gap-4 text-[15px]">
                    <div className="space-y-1">
                      <span className="font-bold text-brand-text-secondary uppercase tracking-wider block">Shipping destination</span>
                      <span className="text-brand-text-primary font-semibold leading-relaxed block">
                        {selectedOrder.shippingAddress}
                      </span>
                    </div>
                    <div className="space-y-1 sm:border-l sm:pl-6 border-brand-border/60">
                      <span className="font-bold text-brand-text-secondary uppercase tracking-wider block">Contact coordinates</span>
                      <span className="text-brand-text-primary font-semibold block">
                        Phone: {selectedOrder.customerPhone}
                      </span>
                      <span className="text-brand-text-secondary/70 font-semibold block">
                        Email: {selectedOrder.customerEmail}
                      </span>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-20 text-[15px] font-bold text-brand-text-secondary uppercase">
                  Select an order to view tracking details
                </div>
              )}
            </div>

          </div>
        )}

        {/* Custom Commission Requests Carousel */}
        <div className="bg-brand-card border border-brand-border rounded-[32px] p-6 sm:p-8 shadow-[0_8px_30px_rgba(234,218,245,0.12)] space-y-6">
          <div className="flex justify-between items-center border-b pb-4 border-brand-border">
            <h3 className="font-display text-[22px] font-bold text-brand-text-primary flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-brand-accent-pink animate-pulse" />
              Custom commissions
            </h3>
            <Link 
              href="/custom-order" 
              className="text-[15px] font-bold text-brand-accent-pink hover:underline flex items-center gap-1 hover:gap-1.5 transition-all"
            >
              Request new custom item <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          
          {/* Horizontal scroll container */}
          <div className="flex gap-6 overflow-x-auto pb-4 pr-2 pt-1 scrollbar-thin">
            {mockCustomCommissions.map(comm => (
              <div 
                key={comm.id}
                className="w-80 border border-brand-border/70 rounded-[24px] p-5 bg-white/50 flex-shrink-0 flex gap-4 hover:border-brand-btn-primary/40 hover:bg-white transition-all shadow-2xs hover:shadow-sm"
              >
                <div className="h-20 w-20 rounded-[16px] overflow-hidden border border-brand-border bg-brand-hero/25 flex-shrink-0">
                  <img 
                    src={comm.imageUrl} 
                    alt={comm.name} 
                    className="h-full w-full object-cover transition-transform hover:scale-105"
                    onError={(e) => { (e.target as HTMLImageElement).src = '/products/pink-dress-doll.jpeg'; }}
                  />
                </div>
                <div className="min-w-0 space-y-1.5 flex-1 text-[15px]">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-brand-text-primary truncate max-w-[140px]">{comm.name}</span>
                    <span className="px-2.5 py-0.5 bg-brand-hero text-brand-btn-primary font-extrabold text-[10px] rounded-full uppercase border border-brand-border/40">
                      {comm.status}
                    </span>
                  </div>
                  <p className="text-[14px] text-brand-text-secondary/75 line-clamp-2 italic font-semibold leading-snug">
                    &ldquo;{comm.notes}&rdquo;
                  </p>
                  <div className="text-[13px] font-bold text-brand-text-secondary/50 uppercase tracking-wide">
                    Requested: {comm.requestedDate}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Past Orders Section */}
        <div className="bg-brand-card border border-brand-border rounded-[32px] p-6 sm:p-8 shadow-[0_8px_30px_rgba(234,218,245,0.12)] space-y-6">
          <div className="flex justify-between items-center border-b pb-4 border-brand-border">
            <h3 className="font-display text-[22px] font-bold text-brand-text-primary flex items-center gap-2">
              <Heart className="h-6 w-6 text-brand-btn-primary fill-brand-btn-primary/10" />
              Past orders
            </h3>
            <Link 
              href="/shop" 
              className="text-[15px] font-bold text-brand-btn-primary hover:underline flex items-center gap-1 hover:gap-1.5 transition-all"
            >
              Browse catalog creations <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          
          <div className="space-y-4">
            <div className="p-6 rounded-[24px] border border-brand-border bg-white/30 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 shadow-2xs hover:border-brand-border transition-colors">
              <div className="flex items-center gap-4 min-w-0">
                <div className="h-16 w-16 rounded-[14px] overflow-hidden border border-brand-border flex-shrink-0 bg-brand-hero/25">
                  <img 
                    src="/products/Family-dolls.jpeg" 
                    alt="Crochet Frame" 
                    className="h-full w-full object-cover"
                    onError={(e) => { (e.target as HTMLImageElement).src = '/logo/logo.jpeg'; }}
                  />
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2.5">
                    <span className="font-display font-extrabold text-[17px] text-brand-text-primary">ORD-0999</span>
                    <span className="px-2.5 py-0.5 bg-emerald-50 text-[#1F8A5B] text-[10px] font-extrabold rounded-full border border-emerald-200/40">
                      DELIVERED
                    </span>
                  </div>
                  <div className="text-brand-text-secondary font-bold text-[15px]">Crochet Photo Frame &amp; Flower Pot Set</div>
                  <div className="text-[13px] font-bold text-brand-text-secondary/50 uppercase tracking-wide">
                    Placed 1 Jun, 2026 &bull; 2 items
                  </div>
                </div>
              </div>
              
              <div className="flex items-center justify-between sm:justify-end gap-5 w-full sm:w-auto border-t sm:border-0 pt-4 sm:pt-0 border-brand-border/50">
                <span className="font-display font-extrabold text-brand-text-primary text-[18px]">LKR 3,299</span>
                <button
                  onClick={fetchOrders}
                  className="px-5 py-2.5 border border-brand-border text-[14px] font-bold rounded-full text-brand-text-primary bg-white hover:bg-brand-hero transition-all shadow-2xs hover:scale-105 active:scale-95 cursor-pointer"
                >
                  View details
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Support Help Banner */}
        <div 
          className="relative overflow-hidden rounded-[32px] p-6 sm:p-10 border border-brand-border shadow-[0_8px_30px_rgba(234,218,245,0.12)]"
          style={{
            background: 'linear-gradient(135deg, #FFFFFF 0%, #F5EAF8 50%, #FFFFFF 100%)',
          }}
        >
          {/* Background decoration */}
          <div className="absolute right-[-20px] bottom-[-20px] opacity-10 w-32 h-32 pointer-events-none select-none">
            <img src="/products/gift-bouquet-set.jpeg" alt="Yarn ball" className="w-full h-full object-cover rounded-full" />
          </div>

          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
            <div className="space-y-2 max-w-xl">
              <h3 className="font-display text-[22px] font-extrabold text-brand-text-primary flex items-center gap-2">
                Need help with your creations?
              </h3>
              <p className="text-[17px] text-brand-text-secondary/80 font-medium leading-relaxed">
                We are always available to coordinate customization requests, adjust mailing directions, or update shipping timelines.
              </p>
            </div>
            
            <div className="flex gap-3.5 w-full md:w-auto flex-wrap">
              <button 
                onClick={handleGeneralWhatsAppContact}
                className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border text-[15px] font-bold transition-all text-[#25D366] bg-[#25D366]/5 border-[#25D366]/20 cursor-pointer hover:bg-[#25D366]/10 shadow-2xs hover:scale-105 active:scale-95"
              >
                <MessageSquare className="h-4.5 w-4.5" /> Chat on WhatsApp
              </button>
              <button 
                onClick={handleGeneralWhatsAppContact}
                className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-brand-btn-primary hover:bg-brand-btn-hover text-white text-[15px] font-bold transition-all cursor-pointer shadow-2xs hover:scale-105 active:scale-95"
              >
                <Mail className="h-4.5 w-4.5" /> Contact us
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
