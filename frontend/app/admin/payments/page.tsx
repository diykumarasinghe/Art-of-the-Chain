'use client';

import React, { useState, useEffect } from 'react';
import { 
  CreditCard, LayoutDashboard, ShieldCheck, DollarSign, 
  CheckCircle, Clock, XCircle, Wallet, Search, ArrowUpDown, 
  Eye, MessageSquare, Download, Calendar, ArrowRight, ChevronLeft, ChevronRight
} from 'lucide-react';
import Link from 'next/link';
import { api } from '@/services/api';
import { Order, OrderStatus } from '@/types';
import { getWhatsAppLink } from '@/utils/whatsapp';

// Import modular components
import AdminLayout from '@/components/admin/AdminLayout';
import OrderDetailsModal from '@/components/orders/OrderDetailsModal';

export default function AdminPaymentsPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Filters State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [methodFilter, setMethodFilter] = useState('ALL');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const data = await api.getOrders();
      setOrders(data);
    } catch (e) {
      console.error("Failed to fetch payments orders ledger", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (id: string, newStatus: OrderStatus) => {
    try {
      const updated = await api.updateOrderStatus(id, newStatus);
      setOrders(prev => prev.map(o => o.id === id ? updated : o));
      if (selectedOrder && selectedOrder.id === id) {
        setSelectedOrder(updated);
      }
      alert(`Payment state updated successfully!`);
    } catch (err) {
      console.error(err);
      alert('Failed to update status.');
    }
  };

  const handleUpdateOrderDetails = async (id: string, fields: Partial<Order>) => {
    try {
      const updated = await api.updateOrderDetails(id, fields);
      setOrders(prev => prev.map(o => o.id === id ? updated : o));
      if (selectedOrder && selectedOrder.id === id) {
        setSelectedOrder(updated);
      }
      alert('Payment details updated successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to update details.');
    }
  };

  const handleWhatsAppChat = (order: Order) => {
    const text = `Hi ${order.customerName}, this is Art of the Chain. We are checking details for your payment of order ID ${order.id.toUpperCase()}. Current Status: ${order.status}.`;
    window.open(getWhatsAppLink(text), '_blank');
  };

  const handleViewDetails = (order: Order) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
  };

  // Helper payment checks
  const checkIsPaid = (order: Order) => {
    const pStatus = order.paymentStatus || order.payment?.status || order.payment?.paymentStatus;
    return pStatus === 'PAID' || ['PAYMENT_COMPLETED', 'CONFIRMED', 'PROCESSING', 'QUALITY_CHECK', 'READY_FOR_PICKUP', 'DISPATCHED', 'DELIVERED'].includes(order.status);
  };

  const checkIsPendingVerification = (order: Order) => {
    const isPaid = checkIsPaid(order);
    const pStatus = order.paymentStatus || order.payment?.status || order.payment?.paymentStatus || 'PENDING';
    const hasSlip = !!order.paymentSlipUrl || !!order.payment?.paymentSlipUrl;
    return !isPaid && (pStatus === 'PENDING_VERIFICATION' || pStatus === 'PAYMENT_PENDING' || (order.paymentType === 'BANK_TRANSFER' && hasSlip));
  };

  const getPaymentStatus = (order: Order) => {
    if (checkIsPaid(order)) return 'PAID';
    if (checkIsPendingVerification(order)) return 'PENDING VERIFICATION';
    if (order.status === 'REJECTED') return 'REJECTED';
    return 'UNPAID';
  };

  const getPaymentMethodLabel = (order: Order) => {
    if (order.paymentType === 'ONLINE') return 'Online Payment';
    if (order.paymentType === 'BANK_TRANSFER') return 'Bank Transfer';
    return 'Cash on Delivery';
  };

  const getPaymentMethodIcon = (order: Order) => {
    if (order.paymentType === 'ONLINE') return '💳';
    if (order.paymentType === 'BANK_TRANSFER') return '🏦';
    return '💵';
  };

  // Filter orders: Only show orders with quotation or payment-related data. Awaiting quote orders are not displayed.
  const basePaymentOrders = orders.filter(o => {
    if (o.status === 'PENDING_REVIEW' && (!o.totalAmount || o.totalAmount === 0)) {
      return false; // Awaiting quote orders are not displayed.
    }
    return true;
  });

  // Calculate Metrics dynamically
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const getMonthDateRange = (monthsAgo = 0) => {
    const d = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1);
    return { month: d.getMonth(), year: d.getFullYear() };
  };

  const currentMonthRange = getMonthDateRange(0);
  const lastMonthRange = getMonthDateRange(1);

  // 1. Total Revenue (Paid orders)
  const totalRevenue = basePaymentOrders
    .filter(checkIsPaid)
    .reduce((sum, o) => sum + (o.totalAmount || o.quoteAmount || 0), 0);

  const thisMonthRevenue = basePaymentOrders
    .filter(o => {
      if (!checkIsPaid(o)) return false;
      const d = new Date(o.createdAt);
      return d.getMonth() === currentMonthRange.month && d.getFullYear() === currentMonthRange.year;
    })
    .reduce((sum, o) => sum + (o.totalAmount || o.quoteAmount || 0), 0);

  const lastMonthRevenue = basePaymentOrders
    .filter(o => {
      if (!checkIsPaid(o)) return false;
      const d = new Date(o.createdAt);
      return d.getMonth() === lastMonthRange.month && d.getFullYear() === lastMonthRange.year;
    })
    .reduce((sum, o) => sum + (o.totalAmount || o.quoteAmount || 0), 0);

  const revenuePercentage = lastMonthRevenue > 0 
    ? ((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100 
    : thisMonthRevenue > 0 ? 100 : 0;

  // 2. Paid Orders
  const paidCount = basePaymentOrders.filter(checkIsPaid).length;
  const paidThisMonth = basePaymentOrders.filter(o => {
    if (!checkIsPaid(o)) return false;
    const d = new Date(o.createdAt);
    return d.getMonth() === currentMonthRange.month && d.getFullYear() === currentMonthRange.year;
  }).length;

  // 3. Unpaid Orders
  const unpaidCount = basePaymentOrders.filter(o => getPaymentStatus(o) === 'UNPAID').length;
  const unpaidThisMonth = basePaymentOrders.filter(o => {
    if (getPaymentStatus(o) !== 'UNPAID') return false;
    const d = new Date(o.createdAt);
    return d.getMonth() === currentMonthRange.month && d.getFullYear() === currentMonthRange.year;
  }).length;

  // 4. Pending Verification
  const pendingVerificationCount = basePaymentOrders.filter(checkIsPendingVerification).length;
  const pendingVerificationThisMonth = basePaymentOrders.filter(o => {
    if (!checkIsPendingVerification(o)) return false;
    const d = new Date(o.createdAt);
    return d.getMonth() === currentMonthRange.month && d.getFullYear() === currentMonthRange.year;
  }).length;

  // 5. Rejected Payments
  const rejectedCount = basePaymentOrders.filter(o => o.status === 'REJECTED').length;

  // Apply filters to Table
  const filteredOrders = basePaymentOrders.filter(order => {
    // Search filter
    const matchesSearch = 
      order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customerPhone.includes(searchQuery);

    // Status filter
    let matchesStatus = true;
    if (statusFilter !== 'ALL') {
      const pStatus = getPaymentStatus(order);
      if (statusFilter === 'PAID') matchesStatus = pStatus === 'PAID';
      else if (statusFilter === 'UNPAID') matchesStatus = pStatus === 'UNPAID';
      else if (statusFilter === 'PENDING_VERIFICATION') matchesStatus = pStatus === 'PENDING VERIFICATION';
      else if (statusFilter === 'REJECTED') matchesStatus = pStatus === 'REJECTED';
    }

    // Method filter
    let matchesMethod = true;
    if (methodFilter !== 'ALL') {
      if (methodFilter === 'BANK_TRANSFER') matchesMethod = order.paymentType === 'BANK_TRANSFER';
      else if (methodFilter === 'ONLINE') matchesMethod = order.paymentType === 'ONLINE';
      else if (methodFilter === 'COD') matchesMethod = order.paymentType !== 'BANK_TRANSFER' && order.paymentType !== 'ONLINE';
    }

    // Date filters
    let matchesFromDate = true;
    if (fromDate) {
      matchesFromDate = new Date(order.createdAt) >= new Date(fromDate);
    }

    let matchesToDate = true;
    if (toDate) {
      matchesToDate = new Date(order.createdAt) <= new Date(toDate + 'T23:59:59');
    }

    return matchesSearch && matchesStatus && matchesMethod && matchesFromDate && matchesToDate;
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Pagination calculations
  const totalItems = filteredOrders.length;
  const totalPages = Math.max(Math.ceil(totalItems / pageSize), 1);
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedOrders = filteredOrders.slice(startIndex, startIndex + pageSize);

  // CSV Exporter
  const handleExportCSV = () => {
    const headers = ['Order ID', 'Customer Name', 'Phone', 'Item', 'Quoted Amount', 'Paid Amount', 'Method', 'Payment Status', 'Uploaded Date'];
    const rows = filteredOrders.map(o => [
      o.id,
      `"${o.customerName}"`,
      o.customerPhone,
      `"${o.items.map(it => it.name).join(', ') || o.dollType || 'Custom Doll'}"`,
      o.totalAmount,
      checkIsPaid(o) ? o.totalAmount : 0,
      getPaymentMethodLabel(o),
      getPaymentStatus(o),
      o.paymentVerifiedAt ? new Date(o.paymentVerifiedAt).toLocaleDateString() : new Date(o.createdAt).toLocaleDateString()
    ]);
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `art_of_the_chain_payments_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto space-y-8 pb-12">
        
        {/* Header Banner */}
        <div 
          className="relative overflow-hidden rounded-3xl p-6 sm:p-8 border border-lilac/50 bg-gradient-to-r from-[#F5EAF8] via-[#EFE3FF] to-[#FFFFFF] shadow-sm flex flex-col md:flex-row justify-between items-center gap-6"
        >
          {/* Background decoration */}
          <div style={{ position: 'absolute', top: '-60px', left: '-60px', width: '240px', height: '240px', background: 'radial-gradient(circle, rgba(253,234,243,0.5) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />

          <div className="flex items-center gap-4.5 w-full md:w-auto relative z-10">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center border border-lilac/30 shadow-xs flex-shrink-0">
              <CreditCard className="h-8 w-8 text-purple-primary" />
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-pink-accent uppercase tracking-wider">
                Financial Operations 💳
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-purple-text mt-1">
                Payments Overview
              </h1>
              <p className="text-xs text-purple-text/60 font-semibold mt-1">
                Review transactions, payment confirmations, and client invoice logs.
              </p>
            </div>
          </div>

          {/* Premium Vector graphic placeholder */}
          <div className="hidden md:block w-36 h-24 relative flex-shrink-0 select-none pointer-events-none z-10">
            <svg viewBox="0 0 160 120" className="w-full h-full text-purple-primary" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Coins */}
              <circle cx="130" cy="90" r="14" fill="#FCD34D" stroke="#F59E0B" strokeWidth="2"/>
              <circle cx="124" cy="94" r="14" fill="#FDE047" stroke="#EAB308" strokeWidth="2"/>
              {/* Phone Body */}
              <rect x="35" y="15" width="55" height="95" rx="10" fill="#3F2A56" />
              <rect x="40" y="22" width="45" height="72" rx="4" fill="#FFFFFF" />
              {/* Card 1 */}
              <rect x="75" y="45" width="55" height="35" rx="6" fill="#E978A7" transform="rotate(-15 75 45)" />
              <circle cx="90" cy="58" r="4" fill="#FFFFFF" opacity="0.5" />
              {/* Card 2 */}
              <rect x="65" y="60" width="55" height="35" rx="6" fill="#9B4DE0" transform="rotate(10 65 60)" />
              {/* Success Check on Phone */}
              <circle cx="62.5" cy="58" r="12" fill="#10B981" />
              <path d="M57.5 58L61 61.5L67.5 54.5" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

          {/* Quick back link */}
          <div className="flex gap-2 flex-shrink-0 self-start md:self-auto w-full md:w-auto justify-end relative z-10">
            <Link 
              href="/admin/dashboard"
              className="flex items-center gap-1.5 px-4.5 py-2.5 rounded-full border border-lilac text-xs font-bold bg-white text-purple-text hover:bg-lavender/30 shadow-sm transition-colors"
            >
              <LayoutDashboard className="h-4 w-4 text-purple-primary" />
              Dashboard
            </Link>
          </div>
        </div>

        {/* Metric Cards Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          
          {/* Card 1: Total Revenue */}
          <div className="bg-white border rounded-3xl p-5 shadow-xs flex items-center gap-3.5" style={{ borderColor: '#F3D7FF' }}>
            <div className="w-10 h-10 rounded-xl bg-pink-accent/10 border border-pink-accent/20 flex items-center justify-center text-pink-accent flex-shrink-0">
              <DollarSign className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[9px] font-bold text-purple-text/50 uppercase tracking-wide">Total Revenue</span>
              <div className="text-base font-extrabold text-purple-text mt-0.5">LKR {totalRevenue.toLocaleString()}</div>
              <div className="text-[8px] font-bold text-emerald-600 mt-0.5 flex items-center gap-0.5">
                ↗ {revenuePercentage.toFixed(1)}% <span className="text-purple-text/40">this month</span>
              </div>
            </div>
          </div>

          {/* Card 2: Paid Orders */}
          <div className="bg-white border rounded-3xl p-5 shadow-xs flex items-center gap-3.5" style={{ borderColor: '#F3D7FF' }}>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 flex-shrink-0">
              <CheckCircle className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[9px] font-bold text-purple-text/50 uppercase tracking-wide">Paid Orders</span>
              <div className="text-base font-extrabold text-purple-text mt-0.5">{paidCount}</div>
              <div className="text-[8px] font-bold text-emerald-600 mt-0.5 flex items-center gap-0.5">
                ↗ {paidThisMonth} <span className="text-purple-text/40">this month</span>
              </div>
            </div>
          </div>

          {/* Card 3: Unpaid Orders */}
          <div className="bg-white border rounded-3xl p-5 shadow-xs flex items-center gap-3.5" style={{ borderColor: '#F3D7FF' }}>
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 flex-shrink-0">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[9px] font-bold text-purple-text/50 uppercase tracking-wide">Unpaid Orders</span>
              <div className="text-base font-extrabold text-purple-text mt-0.5">{unpaidCount}</div>
              <div className="text-[8px] font-bold text-amber-600 mt-0.5 flex items-center gap-0.5">
                ↗ {unpaidThisMonth} <span className="text-purple-text/40">this month</span>
              </div>
            </div>
          </div>

          {/* Card 4: Pending Verification */}
          <div className="bg-white border rounded-3xl p-5 shadow-xs flex items-center gap-3.5" style={{ borderColor: '#F3D7FF' }}>
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 flex-shrink-0">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[9px] font-bold text-purple-text/50 uppercase tracking-wide">Pending Verification</span>
              <div className="text-base font-extrabold text-purple-text mt-0.5">{pendingVerificationCount}</div>
              <div className="text-[8px] font-bold text-blue-600 mt-0.5 flex items-center gap-0.5">
                ↗ {pendingVerificationThisMonth} <span className="text-purple-text/40">this month</span>
              </div>
            </div>
          </div>

          {/* Card 5: Rejected Payments */}
          <div className="bg-white border rounded-3xl p-5 shadow-xs flex items-center gap-3.5" style={{ borderColor: '#F3D7FF' }}>
            <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-500 flex-shrink-0">
              <XCircle className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[9px] font-bold text-purple-text/50 uppercase tracking-wide">Rejected Payments</span>
              <div className="text-base font-extrabold text-purple-text mt-0.5">{rejectedCount}</div>
              <div className="text-[8px] font-bold text-purple-text/40 mt-0.5">
                No change
              </div>
            </div>
          </div>

        </div>

        {/* Filters Card */}
        <div 
          className="bg-white border rounded-[28px] p-5 shadow-2xs space-y-4"
          style={{ borderColor: '#F3D7FF' }}
        >
          <div className="flex flex-wrap items-center gap-4">
            
            {/* Search query */}
            <div className="flex-1 min-w-[240px] relative">
              <Search className="absolute left-3.5 top-3 h-4.5 w-4.5 text-purple-text/40" />
              <input 
                type="text"
                placeholder="Search by Order ID, Customer or Phone..."
                value={searchQuery}
                onChange={e => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-lilac text-xs font-semibold text-purple-text bg-white outline-none focus:border-purple-primary transition-colors placeholder:text-purple-text/30"
              />
            </div>

            {/* Payment Status Dropdown */}
            <div className="w-44">
              <label className="block text-[9px] font-extrabold text-purple-text/40 uppercase mb-1 tracking-wider">Payment Status</label>
              <select
                value={statusFilter}
                onChange={e => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                className="w-full bg-white border border-lilac text-xs font-bold text-purple-text px-3 py-2.5 rounded-xl cursor-pointer outline-none focus:border-purple-primary"
              >
                <option value="ALL">All Status</option>
                <option value="PAID">Paid</option>
                <option value="UNPAID">Unpaid</option>
                <option value="PENDING_VERIFICATION">Pending Verification</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </div>

            {/* Payment Method Dropdown */}
            <div className="w-44">
              <label className="block text-[9px] font-extrabold text-purple-text/40 uppercase mb-1 tracking-wider">Payment Method</label>
              <select
                value={methodFilter}
                onChange={e => { setMethodFilter(e.target.value); setCurrentPage(1); }}
                className="w-full bg-white border border-lilac text-xs font-bold text-purple-text px-3 py-2.5 rounded-xl cursor-pointer outline-none focus:border-purple-primary"
              >
                <option value="ALL">All Methods</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
                <option value="ONLINE">Online Payment</option>
                <option value="COD">Cash on Delivery</option>
              </select>
            </div>

            {/* From Date filter */}
            <div className="w-40 relative">
              <label className="block text-[9px] font-extrabold text-purple-text/40 uppercase mb-1 tracking-wider">From Date</label>
              <div className="relative">
                <input 
                  type="date"
                  value={fromDate}
                  onChange={e => { setFromDate(e.target.value); setCurrentPage(1); }}
                  className="w-full bg-white border border-lilac text-xs font-bold text-purple-text px-3 py-2 rounded-xl outline-none"
                />
              </div>
            </div>

            {/* To Date filter */}
            <div className="w-40 relative">
              <label className="block text-[9px] font-extrabold text-purple-text/40 uppercase mb-1 tracking-wider">To Date</label>
              <div className="relative">
                <input 
                  type="date"
                  value={toDate}
                  onChange={e => { setToDate(e.target.value); setCurrentPage(1); }}
                  className="w-full bg-white border border-lilac text-xs font-bold text-purple-text px-3 py-2 rounded-xl outline-none"
                />
              </div>
            </div>

            {/* Export CSV button */}
            <button
              onClick={handleExportCSV}
              className="px-5 py-2.5 bg-lavender/30 hover:bg-lavender/40 border border-lilac text-purple-primary text-xs font-bold rounded-2xl shadow-2xs transition-all flex items-center gap-1.5 self-end cursor-pointer"
            >
              <Download className="h-4 w-4" />
              Export
            </button>

          </div>
        </div>

        {/* Payments Table Card */}
        <div 
          className="bg-white border rounded-[32px] overflow-hidden shadow-xs"
          style={{ borderColor: '#F3D7FF' }}
        >
          {loading ? (
            <div className="flex h-64 items-center justify-center">
              <div className="animate-spin h-8 w-8 border-3 border-purple-primary border-t-transparent rounded-full" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b text-purple-text/50 font-bold uppercase tracking-wider bg-cream/35" style={{ borderColor: '#F3D7FF' }}>
                    <th className="p-4 font-semibold">Order ID</th>
                    <th className="p-4 font-semibold">Customer Details</th>
                    <th className="p-4 font-semibold">Product / Item</th>
                    <th className="p-4 font-semibold">Quoted Amount</th>
                    <th className="p-4 font-semibold">Paid Amount</th>
                    <th className="p-4 font-semibold">Method</th>
                    <th className="p-4 font-semibold">Payment Status</th>
                    <th className="p-4 font-semibold">Uploaded Date</th>
                    <th className="p-4 font-semibold">Receipt / Slip</th>
                    <th className="p-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="font-medium text-purple-text">
                  {paginatedOrders.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="text-center py-12 text-purple-text/45 font-bold uppercase">No transactions found.</td>
                    </tr>
                  ) : (
                    paginatedOrders.map(order => {
                      const paid = checkIsPaid(order);
                      const pendingVerif = checkIsPendingVerification(order);
                      const paymentStatus = getPaymentStatus(order);
                      
                      // Product summary
                      const itemSummary = order.items && order.items.length > 0
                        ? order.items.map(it => `${it.name} x ${it.quantity}`).join(', ')
                        : order.dollType
                        ? `Custom Crochet Doll (${order.dollType})`
                        : 'Handmade Crochet Doll';

                      const displayDate = new Date(order.paymentVerifiedAt || order.updatedAt || order.createdAt).toLocaleString('en-GB', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true
                      });

                      return (
                        <tr key={order.id} className="border-b last:border-b-0 hover:bg-cream/10" style={{ borderColor: '#F3D7FF/30' }}>
                          
                          {/* Order ID */}
                          <td className="p-4 font-bold">{order.id.toUpperCase()}</td>
                          
                          {/* Customer details */}
                          <td className="p-4">
                            <div className="font-bold">{order.customerName}</div>
                            <div className="text-[10px] text-purple-text/50 flex items-center gap-1.5 mt-0.5">
                              <span>{order.customerPhone}</span>
                              <a 
                                href={`https://wa.me/${order.customerPhone.replace(/[^0-9]/g, '')}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-green-500 hover:scale-110 transition-transform"
                                title="WhatsApp chat"
                              >
                                💬
                              </a>
                            </div>
                          </td>
                          
                          {/* Product / Item */}
                          <td className="p-4 max-w-[140px] truncate" title={itemSummary}>
                            {itemSummary}
                          </td>
                          
                          {/* Quoted Amount */}
                          <td className="p-4 font-semibold text-purple-text/80">
                            LKR {(order.totalAmount || order.quoteAmount || 0).toLocaleString()}
                          </td>
                          
                          {/* Paid Amount */}
                          <td className={`p-4 font-bold ${paid ? 'text-emerald-600' : 'text-rose-500'}`}>
                            LKR {(paid ? (order.totalAmount || order.quoteAmount || 0) : 0).toLocaleString()}
                          </td>
                          
                          {/* Method */}
                          <td className="p-4 whitespace-nowrap text-purple-text/80">
                            <span className="mr-1">{getPaymentMethodIcon(order)}</span>
                            {getPaymentMethodLabel(order)}
                          </td>
                          
                          {/* Payment Status Badge */}
                          <td className="p-4">
                            <span className={`text-[9px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                              paymentStatus === 'PAID'
                                ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                                : paymentStatus === 'PENDING VERIFICATION'
                                ? 'bg-purple-50 text-purple-primary border border-purple-200'
                                : paymentStatus === 'REJECTED'
                                ? 'bg-rose-50 text-rose-500 border border-rose-200'
                                : 'bg-amber-50 text-amber-600 border border-amber-200'
                            }`}>
                              {paymentStatus}
                            </span>
                          </td>
                          
                          {/* Uploaded Date */}
                          <td className="p-4 text-[10px] text-purple-text/60">
                            {displayDate}
                          </td>
                          
                          {/* Receipt / Slip */}
                          <td className="p-4">
                            {order.paymentType === 'BANK_TRANSFER' && order.paymentSlipUrl ? (
                              <a 
                                href={order.paymentSlipUrl.startsWith('http') ? order.paymentSlipUrl : `http://localhost:5000/uploads/${order.paymentSlipUrl}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[10px] font-bold text-pink-accent hover:underline cursor-pointer"
                              >
                                📄 View Slip
                              </a>
                            ) : paid ? (
                              <button
                                onClick={async () => {
                                  try {
                                    await api.downloadPaymentConfirmation(order.id);
                                  } catch (err: any) {
                                    alert(err.message || 'Failed to download receipt');
                                  }
                                }}
                                className="inline-flex items-center gap-1 text-[10px] font-bold text-[#9B4DE0] hover:underline cursor-pointer"
                              >
                                📋 Receipt
                              </button>
                            ) : (
                              <span className="text-[10px] text-purple-text/40">-</span>
                            )}
                          </td>
                          
                          {/* Actions */}
                          <td className="p-4 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1.5">
                              
                              {/* Inline Approve/Reject for Verification slips */}
                              {pendingVerif && (
                                <>
                                  <button
                                    onClick={() => {
                                      if (confirm('Approve payment slip and mark order as payment completed?')) {
                                        handleStatusChange(order.id, 'PAYMENT_COMPLETED');
                                      }
                                    }}
                                    className="h-7 w-7 rounded-full bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 flex items-center justify-center text-emerald-600 cursor-pointer transition-colors"
                                    title="Approve Slip"
                                  >
                                    <CheckCircle className="h-4 w-4" />
                                  </button>
                                  <button
                                    onClick={() => {
                                      const reason = prompt('Enter payment rejection reason:');
                                      if (reason) {
                                        handleUpdateOrderDetails(order.id, { status: 'REJECTED', rejectReason: reason });
                                      }
                                    }}
                                    className="h-7 w-7 rounded-full bg-rose-50 border border-rose-200 hover:bg-rose-100 flex items-center justify-center text-rose-500 cursor-pointer transition-colors"
                                    title="Reject Slip"
                                  >
                                    <XCircle className="h-4 w-4" />
                                  </button>
                                </>
                              )}

                              <button
                                onClick={() => handleViewDetails(order)}
                                className="h-7 w-7 rounded-full bg-lavender/25 border border-lilac hover:bg-lavender/50 flex items-center justify-center text-purple-text cursor-pointer transition-colors"
                                title="View Details"
                              >
                                <Eye className="h-4 w-4" />
                              </button>

                              <button
                                onClick={() => handleWhatsAppChat(order)}
                                className="h-7 w-7 rounded-full bg-green-50 border border-green-200 hover:bg-green-100 flex items-center justify-center text-[#25D366] cursor-pointer transition-colors"
                                title="WhatsApp Chat"
                              >
                                <MessageSquare className="h-4 w-4" />
                              </button>

                            </div>
                          </td>

                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="px-6 py-4 bg-cream/10 border-t flex flex-col sm:flex-row justify-between items-center gap-4" style={{ borderColor: '#F3D7FF' }}>
              <span className="text-[10px] font-bold text-purple-text/50 uppercase">
                Showing {startIndex + 1} to {Math.min(startIndex + pageSize, totalItems)} of {totalItems} payments
              </span>

              <div className="flex items-center gap-4">
                
                {/* Pagination page numbers */}
                <div className="flex items-center gap-1">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    className="h-8 w-8 rounded-xl border border-lilac flex items-center justify-center text-purple-text hover:bg-lavender/30 disabled:opacity-40 disabled:pointer-events-none cursor-pointer transition-colors"
                  >
                    <ChevronLeft className="h-4.5 w-4.5" />
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`h-8 w-8 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                        currentPage === page
                          ? 'bg-purple-primary text-white border border-purple-primary'
                          : 'border border-lilac text-purple-text hover:bg-lavender/30 bg-white'
                      }`}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    className="h-8 w-8 rounded-xl border border-lilac flex items-center justify-center text-purple-text hover:bg-lavender/30 disabled:opacity-40 disabled:pointer-events-none cursor-pointer transition-colors"
                  >
                    <ChevronRight className="h-4.5 w-4.5" />
                  </button>
                </div>

                {/* Page Size dropdown */}
                <div className="flex items-center gap-2">
                  <select
                    value={pageSize}
                    onChange={e => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
                    className="bg-white border border-lilac text-xs font-bold text-purple-text px-2 py-1.5 rounded-xl cursor-pointer"
                  >
                    <option value={5}>5 / page</option>
                    <option value={10}>10 / page</option>
                    <option value={20}>20 / page</option>
                    <option value={50}>50 / page</option>
                  </select>
                </div>

              </div>
            </div>
          )}
        </div>

        {/* Footer info panel */}
        <div 
          className="rounded-[24px] p-4 bg-purple-primary/5 border flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-semibold text-purple-text"
          style={{ borderColor: '#F3D7FF' }}
        >
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-purple-primary/10 text-purple-primary flex items-center justify-center font-bold">i</span>
            <span>Only showing orders with quotation or payment-related data. Awaiting quote orders are not displayed.</span>
          </div>

          <Link
            href="/admin/orders"
            className="flex items-center gap-1.5 px-5 py-2 bg-purple-primary hover:opacity-90 text-white rounded-full text-[11px] font-bold shadow-sm transition-all"
          >
            Go to Orders Queue
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

      </div>

      {/* Admin Order Details Modal Component */}
      <OrderDetailsModal 
        order={selectedOrder}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedOrder(null);
        }}
        onContactWhatsApp={handleWhatsAppChat}
        isAdmin={true}
        onUpdateOrderDetails={handleUpdateOrderDetails}
      />
    </AdminLayout>
  );
}
