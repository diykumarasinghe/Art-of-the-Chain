'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Sparkles, LayoutDashboard, Layers, Search, Filter, ArrowUpDown, 
  Clock, CheckCircle, HelpCircle, Truck, Package, Play, UserCheck, CheckCircle2,
  Calendar, RefreshCw, X, ChevronDown, User, AlertCircle, AlertTriangle
} from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import { api } from '@/services/api';
import { Order, OrderStatus } from '@/types';
import OrderDetailsModal from '@/components/orders/OrderDetailsModal';
import { getWhatsAppLink } from '@/utils/whatsapp';
import { useToast } from '@/context/ToastContext';

export default function AdminProductionPage() {
  const { success: toastSuccess, error: toastError, info: toastInfo } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [stageFilter, setStageFilter] = useState<string>('ALL');
  const [assignedFilter, setAssignedFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<string>('NEWEST');

  // Modal states
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isUpdateOpen, setIsUpdateOpen] = useState(false);

  // Update modal form state
  const [updateStatus, setUpdateStatus] = useState<OrderStatus>('CONFIRMED');
  const [updateProgress, setUpdateProgress] = useState<number>(0);
  const [updateAssignedTo, setUpdateAssignedTo] = useState<string>('Unassigned');
  const [updateEstCompletionDate, setUpdateEstCompletionDate] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Load orders data
  const loadOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getOrders();
      setOrders(data);
    } catch (err: any) {
      console.error('Failed to load orders', err);
      setError('Could not retrieve orders from the server. Make sure the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  // Update state helper on manual detail edits
  const handleUpdateOrderDetails = async (id: string, fields: Partial<Order>) => {
    try {
      const updated = await api.updateOrderDetails(id, fields);
      setOrders(prev => prev.map(o => o.id === id ? updated : o));
      if (selectedOrder && selectedOrder.id === id) {
        setSelectedOrder(updated);
      }
      toastSuccess('Order details updated successfully!');
    } catch (err: any) {
      console.error(err);
      toastError(err.message || 'Failed to update order details.');
    }
  };

  // WhatsApp contact helper
  const handleContactWhatsApp = (order: Order) => {
    const text = `Hi ${order.customerName}, regarding your custom order reference ${order.orderId || order.id}. We are checking in with you on WhatsApp regarding your craft stage.`;
    window.open(getWhatsAppLink(text), '_blank');
  };

  // Open the update production tracking modal
  const openUpdateModal = (order: Order) => {
    setSelectedOrder(order);
    setUpdateStatus(order.status);
    setUpdateProgress(order.progress || 0);
    setUpdateAssignedTo(order.assignedTo || 'Unassigned');
    
    if (order.estimatedCompletionDate) {
      const date = new Date(order.estimatedCompletionDate);
      if (!isNaN(date.getTime())) {
        setUpdateEstCompletionDate(date.toISOString().slice(0, 10));
      } else {
        setUpdateEstCompletionDate('');
      }
    } else {
      setUpdateEstCompletionDate('');
    }
    
    setValidationError(null);
    setIsUpdateOpen(true);
  };

  // Save the production tracking details
  const handleSaveProduction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;

    // Frontend validation
    const progressNum = Number(updateProgress);
    if (isNaN(progressNum) || progressNum < 0 || progressNum > 100) {
      setValidationError('Progress must be a number between 0 and 100.');
      return;
    }

    setSaving(true);
    setValidationError(null);
    try {
      const updated = await api.updateOrderStatus(selectedOrder.id, updateStatus, {
        progress: progressNum,
        assignedTo: updateAssignedTo || 'Unassigned',
        estimatedCompletionDate: updateEstCompletionDate || null
      });

      // Update local state immediately
      setOrders(prev => prev.map(o => o.id === selectedOrder.id ? updated : o));
      setIsUpdateOpen(false);
      setSelectedOrder(null);
    } catch (err: any) {
      console.error('Failed to save production updates', err);
      setValidationError(err.message || 'Failed to persist production queue updates.');
    } finally {
      setSaving(false);
    }
  };

  // Dynamic Metrics Calculation
  const metrics = {
    pendingReview: orders.filter(o => o.status === 'PENDING_REVIEW').length,
    inProduction: orders.filter(o => o.status === 'PROCESSING').length,
    qualityCheck: orders.filter(o => o.status === 'QUALITY_CHECK').length,
    readyToPack: orders.filter(o => o.status === 'READY_FOR_PICKUP').length,
    dispatched: orders.filter(o => o.status === 'DISPATCHED').length,
    completed: orders.filter(o => o.status === 'DELIVERED').length,
  };

  // Get active list of production orders
  const productionStatuses: OrderStatus[] = [
    'CONFIRMED',
    'PAYMENT_COMPLETED',
    'PROCESSING',
    'QUALITY_CHECK',
    'READY_FOR_PICKUP',
    'DISPATCHED',
    'DELIVERED'
  ];

  const productionOrders = orders.filter(o => productionStatuses.includes(o.status));

  // Get unique assigned artists list for filter dropdown
  const uniqueArtists = Array.from(
    new Set(
      productionOrders
        .map(o => o.assignedTo)
        .filter((val): val is string => !!val && val !== 'Unassigned')
    )
  );

  // Apply filters
  const filteredOrders = productionOrders.filter(order => {
    // 1. Search Query Match
    const matchesSearch = 
      order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (order.orderId && order.orderId.toLowerCase().includes(searchQuery.toLowerCase())) ||
      order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customerEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (order.dollType && order.dollType.toLowerCase().includes(searchQuery.toLowerCase()));

    // 2. Stage/Status Filter
    const matchesStage = stageFilter === 'ALL' || order.status === stageFilter;

    // 3. Artist Filter
    const matchesArtist = 
      assignedFilter === 'ALL' || 
      (assignedFilter === 'UNASSIGNED' && (!order.assignedTo || order.assignedTo === 'Unassigned')) ||
      order.assignedTo === assignedFilter;

    return matchesSearch && matchesStage && matchesArtist;
  });

  // Apply Sorting
  const sortedOrders = [...filteredOrders].sort((a, b) => {
    if (sortBy === 'NEWEST') {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    if (sortBy === 'OLDEST') {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    }
    if (sortBy === 'PROGRESS_ASC') {
      return (a.progress || 0) - (b.progress || 0);
    }
    if (sortBy === 'PROGRESS_DESC') {
      return (b.progress || 0) - (a.progress || 0);
    }
    return 0;
  });

  // Date and Remaining label helpers
  const formatDate = (dateStr?: string | Date) => {
    if (!dateStr) return 'Not scheduled';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return 'Not scheduled';
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const getDaysRemainingLabel = (dateStr?: string | Date) => {
    if (!dateStr) return null;
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return null;
    
    const today = new Date();
    today.setHours(0,0,0,0);
    const target = new Date(d);
    target.setHours(0,0,0,0);
    
    const diffTime = target.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) {
      return { text: `${Math.abs(diffDays)}d overdue`, color: 'text-red-600 bg-red-50 border border-red-100' };
    } else if (diffDays === 0) {
      return { text: 'Due today', color: 'text-amber-600 bg-amber-50 border border-amber-100' };
    } else if (diffDays === 1) {
      return { text: 'Due tomorrow', color: 'text-amber-500 bg-amber-50 border border-amber-100' };
    } else {
      return { text: `${diffDays}d left`, color: 'text-emerald-600 bg-emerald-50 border border-emerald-100' };
    }
  };

  const getStatusBadgeStyle = (status: OrderStatus) => {
    switch (status) {
      case 'CONFIRMED':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'PAYMENT_COMPLETED':
        return 'bg-violet-50 text-violet-700 border-violet-200';
      case 'PROCESSING':
        return 'bg-pink-50 text-pink-700 border-pink-200';
      case 'QUALITY_CHECK':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'READY_FOR_PICKUP':
        return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'DISPATCHED':
        return 'bg-sky-50 text-sky-700 border-sky-200';
      case 'DELIVERED':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto space-y-8 font-sans pb-16">
        
        {/* Header Banner */}
        <div 
          className="relative overflow-hidden rounded-3xl p-6 sm:p-8 border border-lilac/50 bg-gradient-to-r from-[#F5EAF8] via-[#EFE3FF] to-[#FFFFFF] shadow-sm flex flex-col md:flex-row justify-between items-center gap-6"
        >
          {/* Background decoration */}
          <div style={{ position: 'absolute', top: '-60px', left: '-60px', width: '240px', height: '240px', background: 'radial-gradient(circle, rgba(253,234,243,0.5) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />

          <div className="flex items-center gap-4.5 w-full md:w-auto relative z-10">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center border border-lilac/30 shadow-xs flex-shrink-0">
              <Sparkles className="h-8 w-8 text-purple-primary" />
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-pink-accent uppercase tracking-wider">
                Production Control 🧶
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-purple-text mt-1">
                Production Queue
              </h1>
              <p className="text-xs text-purple-text/60 font-semibold mt-1">
                Track custom handmade orders, craft stages, quality checks, packaging, and dispatch.
              </p>
            </div>
          </div>

          {/* Quick back link and illustrations */}
          <div className="flex flex-col sm:flex-row items-end sm:items-center gap-3 flex-shrink-0 self-start md:self-auto w-full md:w-auto justify-end relative z-10">
            {/* Page specific visual thumbnail */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-white/70 backdrop-blur-xs rounded-2xl border border-lilac/30 shadow-xs mr-2">
              <img 
                src="/products/Family-dolls.jpeg" 
                alt="Production Queue illustration" 
                className="w-10 h-10 object-cover rounded-lg border border-lilac/25"
              />
              <div className="text-left">
                <div className="text-[10px] font-bold text-purple-text/60">Crafting Queue</div>
                <div className="text-xs font-extrabold text-purple-primary">{productionOrders.length} Active Orders</div>
              </div>
            </div>

            <Link 
              href="/admin/dashboard"
              className="flex items-center gap-1.5 px-4.5 py-2.5 rounded-full border border-lilac text-xs font-bold bg-white text-purple-text hover:bg-lavender/30 shadow-sm transition-colors cursor-pointer"
            >
              <LayoutDashboard className="h-4 w-4 text-purple-primary" />
              Dashboard
            </Link>
          </div>
        </div>

        {/* Quick Operations Tab Bar */}
        <div className="flex flex-wrap gap-2.5 pb-2 border-b border-lilac/20">
          <button 
            onClick={() => toastInfo('Storage & Materials coming soon: Sync yarn, stuffing, and safety-eyes stock!')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full border border-lilac/45 bg-cream/40 hover:bg-lavender/10 text-xs font-bold text-purple-text/75 transition-all cursor-pointer"
          >
            <Layers className="h-3.5 w-3.5 text-purple-primary" />
            Storage / Materials
          </button>
          
          <Link
            href="/admin/dashboard?view=calendar"
            className="flex items-center gap-1.5 px-4 py-2 rounded-full border border-lilac/45 bg-cream/40 hover:bg-lavender/10 text-xs font-bold text-purple-text/75 transition-all cursor-pointer"
          >
            <Calendar className="h-3.5 w-3.5 text-purple-primary" />
            Production Calendar
          </Link>

          <button 
            onClick={() => toastInfo('Reports & Analytics coming soon: Track completion efficiency and artisan workloads!')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full border border-lilac/45 bg-cream/40 hover:bg-lavender/10 text-xs font-bold text-purple-text/75 transition-all cursor-pointer"
          >
            <CheckCircle className="h-3.5 w-3.5 text-purple-primary" />
            Reports & Analytics
          </button>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4.5 rounded-2xl flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="font-bold text-sm">Database Connectivity Issue</h4>
              <p className="text-xs mt-1 leading-relaxed">{error}</p>
              <button 
                onClick={loadOrders} 
                className="mt-3 flex items-center gap-1 px-3 py-1.5 bg-white border border-red-300 rounded-lg text-xs font-bold hover:bg-red-100/50 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Retry Fetch
              </button>
            </div>
          </div>
        )}

        {/* Summary Metrics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          
          {/* Card 1: Pending Review */}
          <div className="bg-white border rounded-2xl p-4 flex flex-col justify-between shadow-xs" style={{ borderColor: '#F3D7FF' }}>
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-purple-text/50 uppercase tracking-wider">Pending Review</span>
              <div className="p-1.5 bg-[#F5EAF8] rounded-lg">
                <Clock className="h-4 w-4 text-purple-primary" />
              </div>
            </div>
            <div className="mt-4">
              <div className="text-2xl font-extrabold text-purple-text">{loading ? '...' : metrics.pendingReview}</div>
              <p className="text-[9px] text-purple-text/45 font-semibold mt-0.5">Custom order requests</p>
            </div>
          </div>

          {/* Card 2: In Production */}
          <div className="bg-white border rounded-2xl p-4 flex flex-col justify-between shadow-xs" style={{ borderColor: '#F3D7FF' }}>
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-purple-text/50 uppercase tracking-wider">In Production</span>
              <div className="p-1.5 bg-pink-50 rounded-lg">
                <Play className="h-4 w-4 text-pink-500" />
              </div>
            </div>
            <div className="mt-4">
              <div className="text-2xl font-extrabold text-purple-text">{loading ? '...' : metrics.inProduction}</div>
              <p className="text-[9px] text-purple-text/45 font-semibold mt-0.5">Actively crocheting</p>
            </div>
          </div>

          {/* Card 3: Quality Check */}
          <div className="bg-white border rounded-2xl p-4 flex flex-col justify-between shadow-xs" style={{ borderColor: '#F3D7FF' }}>
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-purple-text/50 uppercase tracking-wider">Quality Check</span>
              <div className="p-1.5 bg-amber-50 rounded-lg">
                <UserCheck className="h-4 w-4 text-amber-500" />
              </div>
            </div>
            <div className="mt-4">
              <div className="text-2xl font-extrabold text-purple-text">{loading ? '...' : metrics.qualityCheck}</div>
              <p className="text-[9px] text-purple-text/45 font-semibold mt-0.5">Inspecting finishes</p>
            </div>
          </div>

          {/* Card 4: Ready to Pack */}
          <div className="bg-white border rounded-2xl p-4 flex flex-col justify-between shadow-xs" style={{ borderColor: '#F3D7FF' }}>
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-purple-text/50 uppercase tracking-wider">Ready to Pack</span>
              <div className="p-1.5 bg-orange-50 rounded-lg">
                <Package className="h-4 w-4 text-orange-500" />
              </div>
            </div>
            <div className="mt-4">
              <div className="text-2xl font-extrabold text-purple-text">{loading ? '...' : metrics.readyToPack}</div>
              <p className="text-[9px] text-purple-text/45 font-semibold mt-0.5">Waiting for delivery courier</p>
            </div>
          </div>

          {/* Card 5: Dispatched */}
          <div className="bg-white border rounded-2xl p-4 flex flex-col justify-between shadow-xs" style={{ borderColor: '#F3D7FF' }}>
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-purple-text/50 uppercase tracking-wider">Dispatched</span>
              <div className="p-1.5 bg-blue-50 rounded-lg">
                <Truck className="h-4 w-4 text-blue-500" />
              </div>
            </div>
            <div className="mt-4">
              <div className="text-2xl font-extrabold text-purple-text">{loading ? '...' : metrics.dispatched}</div>
              <p className="text-[9px] text-purple-text/45 font-semibold mt-0.5">With courier / transit</p>
            </div>
          </div>

          {/* Card 6: Completed */}
          <div className="bg-white border rounded-2xl p-4 flex flex-col justify-between shadow-xs" style={{ borderColor: '#F3D7FF' }}>
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-purple-text/50 uppercase tracking-wider">Completed</span>
              <div className="p-1.5 bg-emerald-50 rounded-lg">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              </div>
            </div>
            <div className="mt-4">
              <div className="text-2xl font-extrabold text-purple-text">{loading ? '...' : metrics.completed}</div>
              <p className="text-[9px] text-purple-text/45 font-semibold mt-0.5">Successfully delivered</p>
            </div>
          </div>

        </div>

        {/* Filters and Controls Toolbar */}
        <div className="bg-white border rounded-2xl p-4.5 space-y-4 shadow-xs" style={{ borderColor: '#F3D7FF' }}>
          
          <div className="flex flex-col lg:flex-row gap-4 justify-between font-sans">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-purple-text/30" />
              <input
                type="text"
                placeholder="Search by Order ID, Customer Name, or Custom Item specs..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-10.5 pr-4 py-2.5 rounded-full border border-lilac text-xs font-semibold text-purple-text placeholder:text-purple-text/30 focus:outline-none focus:ring-1 focus:ring-purple-primary transition-all"
              />
            </div>

            {/* Quick Filter Selects */}
            <div className="flex flex-wrap sm:flex-nowrap gap-3 items-center">
              {/* Stage Filter */}
              <div className="flex items-center gap-1.5 w-full sm:w-auto">
                <Filter className="h-3.5 w-3.5 text-purple-primary flex-shrink-0" />
                <select
                  value={stageFilter}
                  onChange={e => setStageFilter(e.target.value)}
                  className="w-full sm:w-auto bg-white border border-lilac text-xs font-bold text-purple-text rounded-xl py-2 px-3 focus:outline-none cursor-pointer"
                >
                  <option value="ALL">All Stages</option>
                  <option value="CONFIRMED">Confirmed</option>
                  <option value="PAYMENT_COMPLETED">Payment Completed</option>
                  <option value="PROCESSING">Processing</option>
                  <option value="QUALITY_CHECK">Quality Check</option>
                  <option value="READY_FOR_PICKUP">Ready for Pickup</option>
                  <option value="DISPATCHED">Dispatched</option>
                  <option value="DELIVERED">Delivered</option>
                </select>
              </div>

              {/* Artist Filter */}
              <div className="flex items-center gap-1.5 w-full sm:w-auto">
                <User className="h-3.5 w-3.5 text-purple-primary flex-shrink-0" />
                <select
                  value={assignedFilter}
                  onChange={e => setAssignedFilter(e.target.value)}
                  className="w-full sm:w-auto bg-white border border-lilac text-xs font-bold text-purple-text rounded-xl py-2 px-3 focus:outline-none cursor-pointer"
                >
                  <option value="ALL">All Assigned</option>
                  <option value="UNASSIGNED">Unassigned</option>
                  {uniqueArtists.map(artist => (
                    <option key={artist} value={artist}>{artist}</option>
                  ))}
                </select>
              </div>

              {/* Sort Controls */}
              <div className="flex items-center gap-1.5 w-full sm:w-auto">
                <ArrowUpDown className="h-3.5 w-3.5 text-purple-primary flex-shrink-0" />
                <select
                  value={sortBy}
                  onChange={e => setSortBy(e.target.value)}
                  className="w-full sm:w-auto bg-white border border-lilac text-xs font-bold text-purple-text rounded-xl py-2 px-3 focus:outline-none cursor-pointer"
                >
                  <option value="NEWEST">Newest Placed</option>
                  <option value="OLDEST">Oldest Placed</option>
                  <option value="PROGRESS_ASC">Progress (Low to High)</option>
                  <option value="PROGRESS_DESC">Progress (High to Low)</option>
                </select>
              </div>
            </div>
          </div>

        </div>

        {/* Production Table Box */}
        <div className="bg-white border rounded-[32px] overflow-hidden shadow-sm" style={{ borderColor: '#F3D7FF' }}>
          {loading ? (
            /* Skeleton Loading State */
            <div className="p-12 text-center space-y-4">
              <RefreshCw className="h-8 w-8 text-purple-primary animate-spin mx-auto" />
              <p className="text-xs text-purple-text/60 font-semibold">Retrieving workspace production schedule...</p>
            </div>
          ) : sortedOrders.length === 0 ? (
            /* Empty State */
            <div className="p-16 text-center space-y-6 max-w-md mx-auto">
              <div className="w-16 h-16 bg-lavender/30 text-purple-primary rounded-full flex items-center justify-center mx-auto border border-lilac/30">
                <Layers className="h-8 w-8" />
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-lg font-bold text-purple-text">No active production orders</h3>
                <p className="text-xs text-purple-text/60 font-semibold leading-relaxed">
                  Confirmed or paid custom orders will automatically appear here once their quotes are approved.
                </p>
              </div>
              <div className="pt-2 flex justify-center gap-3">
                <Link
                  href="/admin/orders"
                  className="flex items-center gap-1.5 px-6 py-2.5 bg-purple-primary hover:bg-purple-primary/95 text-white text-xs font-bold rounded-full shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Go to Orders Queue
                </Link>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setStageFilter('ALL');
                    setAssignedFilter('ALL');
                  }}
                  className="px-5 py-2.5 bg-white border border-lilac text-xs font-bold rounded-full text-purple-text hover:bg-lavender/25 transition-colors cursor-pointer"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          ) : (
            /* Active Table View */
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F5EAF8]/30 border-b text-[10px] font-extrabold uppercase text-purple-text/60 tracking-wider font-sans" style={{ borderColor: '#F3D7FF' }}>
                    <th className="py-4 px-6">Order Details</th>
                    <th className="py-4 px-6">Custom Item Spec</th>
                    <th className="py-4 px-6">Craft Stage</th>
                    <th className="py-4 px-6">Completion Progress</th>
                    <th className="py-4 px-6">Assigned Artist</th>
                    <th className="py-4 px-6">Est. Completion</th>
                    <th className="py-4 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y text-xs text-purple-text/80 font-medium" style={{ borderColor: '#F3D7FF' }}>
                  {sortedOrders.map((order) => {
                    const estRemaining = getDaysRemainingLabel(order.estimatedCompletionDate);
                    return (
                      <tr 
                        key={order.id}
                        className="hover:bg-[#FDF9FF]/30 transition-colors font-sans"
                      >
                        {/* Order Details */}
                        <td className="py-5 px-6 space-y-1">
                          <div className="font-bold text-purple-text hover:text-purple-primary transition-colors cursor-pointer text-xs" onClick={() => { setSelectedOrder(order); setIsDetailsOpen(true); }}>
                            {(order.orderId || order.id).toUpperCase()}
                          </div>
                          <div className="text-[10px] text-purple-text/50 font-bold">
                            Placed: {new Date(order.createdAt).toLocaleDateString('en-GB')}
                          </div>
                          <div className="text-[11px] text-purple-text font-bold truncate max-w-[150px]">
                            👤 {order.customerName}
                          </div>
                        </td>

                        {/* Custom Item Spec */}
                        <td className="py-5 px-6 space-y-1 max-w-[200px]">
                          <div className="font-bold text-purple-text text-[11px]">
                            {order.dollType || 'Custom Crochet Item'}
                          </div>
                          <div className="text-[10px] text-purple-text/60 space-y-0.5">
                            <div><b>Spec:</b> {order.colors || 'Custom colors'}</div>
                            <div><b>Size:</b> {order.size || 'Medium'}</div>
                          </div>
                        </td>

                        {/* Stage */}
                        <td className="py-5 px-6">
                          <span 
                            className={`px-3 py-1 rounded-full border text-[10px] font-extrabold uppercase inline-block shadow-2xs ${getStatusBadgeStyle(order.status)}`}
                          >
                            {order.status.replace(/_/g, ' ')}
                          </span>
                        </td>

                        {/* Progress Bar */}
                        <td className="py-5 px-6 min-w-[140px]">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs w-8 text-right text-purple-primary">
                              {order.progress ?? 0}%
                            </span>
                            <div className="flex-1 h-2 bg-lavender/30 rounded-full overflow-hidden border border-lilac/10">
                              <div 
                                className="h-full rounded-full transition-all duration-500 bg-gradient-to-r from-[#C297F0] to-[#9B4DE0]"
                                style={{ width: `${order.progress ?? 0}%` }}
                              />
                            </div>
                          </div>
                        </td>

                        {/* Assigned Artist */}
                        <td className="py-5 px-6">
                          <div className="flex items-center gap-1.5">
                            <div className="w-6 h-6 bg-[#EFE3FF] text-purple-primary rounded-full flex items-center justify-center font-bold text-[9px] uppercase border border-lilac/30">
                              {(order.assignedTo || 'U').slice(0, 2)}
                            </div>
                            <div>
                              <div className="font-bold text-[11px] text-purple-text truncate max-w-[130px]">
                                {order.assignedTo || 'Unassigned'}
                              </div>
                              <div className="text-[9px] text-purple-text/45 font-bold uppercase">
                                Craft Lead
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Est. Completion */}
                        <td className="py-5 px-6 space-y-1">
                          <div className="font-bold text-[11px] text-purple-text">
                            {formatDate(order.estimatedCompletionDate)}
                          </div>
                          {estRemaining && (
                            <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase inline-block border ${estRemaining.color}`}>
                              {estRemaining.text}
                            </span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="py-5 px-6 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => { setSelectedOrder(order); setIsDetailsOpen(true); }}
                              className="px-3 py-1.5 bg-white border border-lilac text-[10px] font-extrabold rounded-xl text-purple-text hover:bg-lavender/25 transition-colors cursor-pointer"
                            >
                              Details
                            </button>
                            <button
                              onClick={() => openUpdateModal(order)}
                              className="px-3 py-1.5 bg-purple-primary text-white text-[10px] font-extrabold rounded-xl hover:opacity-90 shadow-xs cursor-pointer"
                            >
                              Update
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>

      {/* Production Update Tracking Modal */}
      {isUpdateOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-purple-dark/40 backdrop-blur-md transition-opacity" 
            onClick={() => setIsUpdateOpen(false)}
          />
          
          {/* Form Modal */}
          <form 
            onSubmit={handleSaveProduction}
            className="relative w-full max-w-md bg-white border border-lilac rounded-[32px] shadow-2xl overflow-hidden z-10 flex flex-col font-sans"
            style={{ borderColor: '#F3D7FF' }}
          >
            {/* Header */}
            <div className="px-6 py-4 bg-[#F5EAF8]/40 border-b flex justify-between items-center" style={{ borderColor: '#F3D7FF' }}>
              <div>
                <h3 className="font-display text-base font-bold text-purple-text">
                  Update Production Tracking
                </h3>
                <span className="text-[10px] font-bold text-purple-primary uppercase tracking-wider block mt-0.5">
                  Order ID: {(selectedOrder.orderId || selectedOrder.id).toUpperCase()}
                </span>
              </div>
              <button 
                type="button"
                onClick={() => setIsUpdateOpen(false)}
                className="h-8 w-8 rounded-full border border-lilac flex items-center justify-center text-purple-text hover:bg-lavender/30 cursor-pointer transition-colors"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-5 overflow-y-auto max-h-[75vh]">
              {validationError && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-xl flex items-center gap-2">
                  <AlertTriangle className="h-4.5 w-4.5 text-red-500 flex-shrink-0" />
                  <span>{validationError}</span>
                </div>
              )}

              {/* Status/Stage Select */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-extrabold uppercase text-purple-text/50 tracking-wider">
                  Production Stage
                </label>
                <select
                  value={updateStatus}
                  onChange={e => setUpdateStatus(e.target.value as OrderStatus)}
                  className="w-full bg-white border border-lilac text-xs font-bold text-purple-text rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-purple-primary cursor-pointer"
                  required
                >
                  <option value="CONFIRMED">CONFIRMED (Payment verified, queuing)</option>
                  <option value="PAYMENT_COMPLETED">PAYMENT COMPLETED (Intake complete)</option>
                  <option value="PROCESSING">PROCESSING (Actively crafting)</option>
                  <option value="QUALITY_CHECK">QUALITY CHECK (Inspection stage)</option>
                  <option value="READY_FOR_PICKUP">READY FOR PICKUP (Packaged & waiting)</option>
                  <option value="DISPATCHED">DISPATCHED (Shipped/In transit)</option>
                  <option value="DELIVERED">DELIVERED (Completed)</option>
                </select>
              </div>

              {/* Progress Slider & Input */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-extrabold uppercase text-purple-text/50 tracking-wider">
                    Completion Progress (%)
                  </label>
                  <span className="text-xs font-extrabold text-purple-primary bg-[#F5EAF8] px-2 py-0.5 rounded-md border border-lilac/30">
                    {updateProgress}%
                  </span>
                </div>
                
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={updateProgress}
                    onChange={e => setUpdateProgress(Number(e.target.value))}
                    className="flex-1 accent-purple-primary h-2 bg-lavender/30 rounded-lg cursor-pointer"
                  />
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={updateProgress}
                    onChange={e => {
                      const val = Number(e.target.value);
                      if (val >= 0 && val <= 100) setUpdateProgress(val);
                    }}
                    className="w-16 border border-lilac text-xs font-bold text-purple-text p-2 rounded-xl text-center focus:outline-none"
                  />
                </div>
              </div>

              {/* Assigned Artist/Team Member */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-extrabold uppercase text-purple-text/50 tracking-wider">
                  Assigned Craft Artist / Lead
                </label>
                <input
                  type="text"
                  placeholder="e.g. Tharushi J. / Crochet Artist"
                  value={updateAssignedTo}
                  onChange={e => setUpdateAssignedTo(e.target.value)}
                  className="w-full bg-white border border-lilac text-xs font-bold text-purple-text rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-purple-primary"
                />
                <span className="text-[9px] font-semibold text-purple-text/45 block px-1">
                  Default: "Unassigned" if empty.
                </span>
              </div>

              {/* Estimated Completion Date */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-extrabold uppercase text-purple-text/50 tracking-wider">
                  Estimated Completion Date
                </label>
                <input
                  type="date"
                  value={updateEstCompletionDate}
                  onChange={e => setUpdateEstCompletionDate(e.target.value)}
                  className="w-full bg-white border border-lilac text-xs font-bold text-purple-text rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-purple-primary"
                />
                <span className="text-[9px] font-semibold text-purple-text/45 block px-1">
                  Optional. Leave blank to mark as "Not scheduled".
                </span>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-white border-t flex gap-3 justify-end" style={{ borderColor: '#F3D7FF' }}>
              <button 
                type="button"
                onClick={() => setIsUpdateOpen(false)}
                className="px-5 py-2.5 border border-lilac text-xs font-bold rounded-full text-purple-text hover:bg-lavender/30 cursor-pointer"
              >
                Cancel
              </button>
              <button 
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 bg-purple-primary text-white rounded-full text-xs font-bold cursor-pointer hover:opacity-90 transition-all flex items-center gap-1.5"
              >
                {saving ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Saving...
                  </>
                ) : 'Save Tracking'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Standard Details Modal */}
      {isDetailsOpen && selectedOrder && (
        <OrderDetailsModal
          order={selectedOrder}
          isOpen={isDetailsOpen}
          onClose={() => { setIsDetailsOpen(false); setSelectedOrder(null); }}
          onContactWhatsApp={handleContactWhatsApp}
          isAdmin={true}
          onUpdateOrderDetails={handleUpdateOrderDetails}
        />
      )}
    </AdminLayout>
  );
}
