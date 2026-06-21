'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  LayoutDashboard, Layers, ShoppingCart, Users, ChevronRight, 
  Clock, AlertTriangle, DollarSign, FileText, CheckCircle, 
  MessageSquare, RefreshCw, Send, Calendar as CalendarIcon, Tag,
  ClipboardList
} from 'lucide-react';
import { api } from '@/services/api';
import { Order, Product, OrderStatus } from '@/types';
import { getWhatsAppLink } from '@/utils/whatsapp';
import { useToast } from '@/context/ToastContext';

// Import modular components
import AdminLayout from '@/components/admin/AdminLayout';
import AdminDashboardCards from '@/components/admin/AdminDashboardCards';
import RecentOrdersTable from '@/components/admin/RecentOrdersTable';
import AdminCalendarView from '@/components/admin/AdminCalendarView';
import OrderDetailsModal from '@/components/orders/OrderDetailsModal';

export default function AdminDashboardPage() {
  const { success: toastSuccess, error: toastError } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Selected order details modal state
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Income report state
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [incomeReport, setIncomeReport] = useState<any>({
    totalIncome: 0,
    paidOrdersCount: 0,
    pendingPaymentsCount: 0,
    cancelledOrRejectedCount: 0
  });
  const [loadingIncome, setLoadingIncome] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const allOrders = await api.getOrders();
      const allProducts = await api.getProducts();
      setOrders(allOrders);
      setProducts(allProducts);

      // Fetch notifications with safe fallback
      try {
        const notiData = await api.getNotifications();
        setNotifications(notiData.notifications || []);
      } catch (notiErr) {
        // TODO: Configure notifications API or connection log
        console.warn("Notifications API could not be connected. Using fallback.", notiErr);
        setNotifications([]);
      }
    } catch (e) {
      console.error("Failed to load workspace data", e);
    } finally {
      setLoading(false);
    }
  };

  const fetchIncomeReport = async (month: number, year: number) => {
    setLoadingIncome(true);
    try {
      const report = await api.getAdminMonthlyIncome(month, year);
      setIncomeReport({
        totalIncome: report.totalIncome || 0,
        paidOrdersCount: report.paidOrdersCount || 0,
        pendingPaymentsCount: report.pendingPaymentsCount || 0,
        cancelledOrRejectedCount: report.cancelledOrRejectedCount || 0
      });
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingIncome(false);
    }
  };

  const handleDownloadPdf = async () => {
    try {
      await api.downloadAdminOrdersPdf(selectedMonth, selectedYear);
    } catch (e) {
      console.error(e);
      alert('Failed to download PDF report');
    }
  };

  const handleStatusChange = async (id: string, newStatus: OrderStatus) => {
    try {
      const updated = await api.updateOrderStatus(id, newStatus);
      setOrders(prev => prev.map(o => o.id === id ? updated : o));
      if (selectedOrder && selectedOrder.id === id) {
        setSelectedOrder(updated);
      }
      toastSuccess(`Order status updated to ${newStatus.replace(/_/g, ' ')} successfully!`);
    } catch (err) {
      console.error(err);
      toastError('Failed to update status.');
    }
  };

  const handleUpdateOrderDetails = async (id: string, fields: Partial<Order>) => {
    try {
      const updated = await api.updateOrderDetails(id, fields);
      setOrders(prev => prev.map(o => o.id === id ? updated : o));
      if (selectedOrder && selectedOrder.id === id) {
        setSelectedOrder(updated);
      }
      toastSuccess('Order details updated successfully!');
    } catch (err) {
      console.error(err);
      toastError('Failed to update order details.');
    }
  };

  const handleWhatsAppChat = (order: Order) => {
    const text = `Hi ${order.customerName}, this is Art of the Chain. We are checking details for order ID ${order.id}. Current Status: ${order.status}.`;
    window.open(getWhatsAppLink(text), '_blank');
  };

  const handleViewDetails = (order: Order) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    fetchIncomeReport(selectedMonth, selectedYear);
  }, [selectedMonth, selectedYear]);

  // Metric Calculation Functions (User Rules)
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

  // Pending Actions
  const waitingForReview = orders.filter(o => o.status === 'PENDING_REVIEW').length;
  const needingQuotation = orders.filter(o => o.status === 'PENDING_REVIEW' && (!o.totalAmount || o.totalAmount === 0)).length;
  const waitingVerification = orders.filter(checkIsPendingVerification).length;
  const productionUpdatesRequired = orders.filter(o => ['PROCESSING', 'QUALITY_CHECK', 'CONFIRMED'].includes(o.status)).length;
  // TODO: Integrate WhatsApp webhook to get unread contact messages (Backend API does not exist yet)
  const customerMessages = 0;

  // Payments overview
  const totalRevenue = orders.filter(checkIsPaid).reduce((sum, o) => sum + (o.totalAmount || o.quoteAmount || 0), 0);
  const paidCount = orders.filter(checkIsPaid).length;
  const unpaidCount = orders.filter(o => !checkIsPaid(o) && o.status !== 'CANCELLED' && o.status !== 'REJECTED').length;
  const recentPayments = [...orders]
    .filter(o => checkIsPaid(o) || checkIsPendingVerification(o))
    .sort((a, b) => new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime())
    .slice(0, 3);

  // Production status counts
  const prodPendingReview = orders.filter(o => o.status === 'PENDING_REVIEW').length;
  const prodQuoted = orders.filter(o => o.status === 'QUOTE_SENT' || o.status === 'PAYMENT_PENDING').length;
  const prodConfirmed = orders.filter(o => (o.status as string) === 'CONFIRMED' || o.status === 'PAYMENT_COMPLETED').length;
  const prodInProduction = orders.filter(o => o.status === 'PROCESSING' || o.status === 'QUALITY_CHECK').length;
  const prodReadyToShip = orders.filter(o => o.status === 'READY_FOR_PICKUP').length;
  const prodDispatched = orders.filter(o => o.status === 'DISPATCHED').length;
  const prodCompleted = orders.filter(o => o.status === 'DELIVERED').length;

  // Monthly Revenue Chart calculation (Last 6 Months)
  const getPastSixMonths = () => {
    const months = [];
    const today = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      months.push({
        name: d.toLocaleString('default', { month: 'short' }),
        monthNum: d.getMonth(),
        year: d.getFullYear(),
        revenue: 0
      });
    }
    return months;
  };

  const chartData = getPastSixMonths().map(m => {
    const rev = orders
      .filter(o => {
        if (!checkIsPaid(o)) return false;
        const oDate = new Date(o.createdAt);
        return oDate.getMonth() === m.monthNum && oDate.getFullYear() === m.year;
      })
      .reduce((sum, o) => sum + (o.totalAmount || o.quoteAmount || 0), 0);
    return { ...m, revenue: rev };
  });

  const maxRevenue = Math.max(...chartData.map(d => d.revenue), 1000);

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto space-y-8 pb-12">
        
        {/* Section 1: Hero Card */}
        <div 
          className="relative overflow-hidden rounded-3xl p-6 sm:p-8 border border-lilac/50 bg-gradient-to-r from-[#F5EAF8] via-[#EFE3FF] to-[#FFFFFF] shadow-sm flex flex-col lg:flex-row justify-between items-center gap-6"
        >
          <div style={{ position: 'absolute', top: '-60px', left: '-60px', width: '240px', height: '240px', background: 'radial-gradient(circle, rgba(253,234,243,0.5) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4.5 w-full lg:w-auto relative z-10">
            <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center border border-lilac/30 shadow-xs flex-shrink-0">
              <LayoutDashboard className="h-7 w-7 text-purple-primary" />
            </div>
            <div>
              <div className="text-pink-accent text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                Welcome back, Admin! 👋
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-purple-text mt-0.5 leading-tight">
                Owner Management Console
              </h1>
              <p className="text-xs text-purple-text/60 font-semibold mt-1 max-w-lg">
                Manage custom orders, payments, production, and customer updates.
              </p>
            </div>
          </div>

          <div className="hidden xl:flex items-center justify-center flex-shrink-0 select-none pointer-events-none relative w-28 h-28">
            <div className="absolute inset-0 bg-[#EFE3FF]/40 rounded-full animate-pulse" />
            <div className="w-24 h-24 rounded-full overflow-hidden border-3 border-white shadow-md relative z-10">
              <img 
                src="/admin/dashboard_console.png" 
                alt="Crochet preview" 
                className="w-full h-full object-cover" 
              />
            </div>
          </div>

          {/* Quick buttons */}
          <div className="flex flex-col gap-2 w-full lg:w-auto relative z-10">
            {[
              { label: 'Review Orders', href: '/admin/orders?filter=PENDING_REVIEW', icon: ClipboardList },
              { label: 'View Payments', href: '/admin/payments', icon: DollarSign },
              { label: 'Manage Products', href: '/admin/products', icon: Layers }
            ].map((link, idx) => {
              const LinkIcon = link.icon;
              return (
                <Link 
                  key={idx}
                  href={link.href}
                  className="flex items-center justify-between px-4 py-2.5 bg-white border border-lilac hover:bg-lavender/10 text-purple-text text-[11px] font-bold rounded-xl shadow-2xs min-w-[200px] transition-all hover:scale-[1.01]"
                >
                  <div className="flex items-center gap-2">
                    <LinkIcon className="h-4 w-4 text-purple-primary" />
                    <span>{link.label}</span>
                  </div>
                  <ChevronRight className="h-3 w-3 text-purple-text/40" />
                </Link>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="flex h-96 items-center justify-center bg-white rounded-3xl border border-lilac">
            <div className="animate-spin h-8 w-8 border-3 border-purple-primary border-t-transparent rounded-full" />
          </div>
        ) : (
          <div className="space-y-8">
            
            {/* Section 2: Summary Cards */}
            <AdminDashboardCards orders={orders} products={products} />

            {/* Main Content Layout Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              
              {/* Left Column (2/3 width) */}
              <div className="lg:col-span-2 space-y-8">
                
                {/* Section 4: Recent Orders Table */}
                <RecentOrdersTable 
                  orders={orders} 
                  onViewDetails={handleViewDetails}
                  onUpdateOrderDetails={handleUpdateOrderDetails}
                  onStatusChange={handleStatusChange}
                  onWhatsAppChat={handleWhatsAppChat}
                />

                {/* Section 9: Fulfillment Calendar */}
                <div className="bg-white border rounded-[32px] p-2" style={{ borderColor: '#F3D7FF' }}>
                  <AdminCalendarView orders={orders} />
                </div>

              </div>

              {/* Right Column (1/3 width) */}
              <div className="lg:col-span-1 space-y-8">
                
                {/* Section 3: Pending Actions Panel */}
                <div 
                  className="bg-white border rounded-3xl p-6 shadow-sm space-y-4"
                  style={{ borderColor: '#F3D7FF' }}
                >
                  <h3 className="font-display text-base font-bold text-purple-text">
                    Pending Actions Check
                  </h3>
                  <div className="flex flex-col gap-2.5">
                    
                    <Link 
                      href="/admin/orders?filter=PENDING_REVIEW"
                      className="flex items-center justify-between p-3 rounded-2xl bg-cream/35 border border-lilac/30 hover:bg-lavender/10 transition-colors"
                    >
                      <div className="flex items-center gap-2 text-xs font-semibold text-purple-text">
                        <span className="w-2 h-2 rounded-full bg-purple-primary" />
                        <span>Waiting review</span>
                      </div>
                      <span className="text-[10px] font-extrabold bg-[#EFE3FF] text-purple-primary px-2.5 py-1 rounded-full">
                        {waitingForReview}
                      </span>
                    </Link>

                    <Link 
                      href="/admin/orders?filter=PENDING_REVIEW"
                      className="flex items-center justify-between p-3 rounded-2xl bg-cream/35 border border-lilac/30 hover:bg-lavender/10 transition-colors"
                    >
                      <div className="flex items-center gap-2 text-xs font-semibold text-purple-text">
                        <span className="w-2 h-2 rounded-full bg-pink-accent" />
                        <span>Needing quotation</span>
                      </div>
                      <span className="text-[10px] font-extrabold bg-pink-light/30 text-pink-accent px-2.5 py-1 rounded-full">
                        {needingQuotation}
                      </span>
                    </Link>

                    <Link 
                      href="/admin/payments"
                      className="flex items-center justify-between p-3 rounded-2xl bg-cream/35 border border-lilac/30 hover:bg-lavender/10 transition-colors"
                    >
                      <div className="flex items-center gap-2 text-xs font-semibold text-purple-text">
                        <span className="w-2 h-2 rounded-full bg-blue-500" />
                        <span>Payments verification</span>
                      </div>
                      <span className="text-[10px] font-extrabold bg-blue-50 text-blue-600 px-2.5 py-1 rounded-full">
                        {waitingVerification}
                      </span>
                    </Link>

                    <Link 
                      href="/admin/production"
                      className="flex items-center justify-between p-3 rounded-2xl bg-cream/35 border border-lilac/30 hover:bg-lavender/10 transition-colors"
                    >
                      <div className="flex items-center gap-2 text-xs font-semibold text-purple-text">
                        <span className="w-2 h-2 rounded-full bg-amber-500" />
                        <span>Production updates</span>
                      </div>
                      <span className="text-[10px] font-extrabold bg-amber-50 text-amber-700 px-2.5 py-1 rounded-full">
                        {productionUpdatesRequired}
                      </span>
                    </Link>

                    <div 
                      className="flex items-center justify-between p-3 rounded-2xl bg-cream/10 border border-dashed border-lilac/30"
                      title="Connect chat API integration"
                    >
                      <div className="flex items-center gap-2 text-xs font-semibold text-purple-text/50">
                        <span className="w-2 h-2 rounded-full bg-gray-300" />
                        <span>Customer chats waiting</span>
                      </div>
                      <span className="text-[9px] font-extrabold bg-gray-50 text-gray-500 px-2 py-0.5 rounded border">
                        {customerMessages}
                      </span>
                    </div>

                  </div>
                </div>

                {/* Section 5: Payment Overview */}
                <div 
                  className="bg-white border rounded-3xl p-6 shadow-sm space-y-4"
                  style={{ borderColor: '#F3D7FF' }}
                >
                  <h3 className="font-display text-base font-bold text-purple-text">
                    Payment Status Room
                  </h3>
                  
                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="p-3 bg-gradient-to-br from-[#E6F9F3] to-[#dcfce7] border border-emerald-100 rounded-2xl">
                      <span className="text-[9px] font-bold text-emerald-700 uppercase tracking-wide">Paid Orders</span>
                      <div className="text-lg font-extrabold text-emerald-800 mt-0.5">{paidCount}</div>
                    </div>
                    <div className="p-3 bg-amber-50/50 border border-amber-100 rounded-2xl">
                      <span className="text-[9px] font-bold text-amber-700 uppercase tracking-wide">Unpaid Orders</span>
                      <div className="text-lg font-extrabold text-amber-800 mt-0.5">{unpaidCount}</div>
                    </div>
                    <div className="col-span-2 p-3.5 bg-purple-light/20 border border-lilac/30 rounded-2xl">
                      <span className="text-[9px] font-bold text-purple-text/60 uppercase tracking-wide">Total Paid Volume</span>
                      <div className="text-lg font-extrabold text-purple-primary mt-0.5">LKR {totalRevenue.toLocaleString()}</div>
                    </div>
                  </div>

                  <div className="border-t border-lilac/30 pt-3 space-y-2">
                    <span className="text-[9px] font-bold text-purple-text/40 uppercase tracking-wider block">Recent Payment Slips</span>
                    {recentPayments.length === 0 ? (
                      <p className="text-[10px] text-purple-text/45 text-center py-2 font-semibold">No recent slip activity</p>
                    ) : (
                      <div className="space-y-1.5">
                        {recentPayments.map(pay => {
                          const paid = checkIsPaid(pay);
                          return (
                            <Link 
                              key={pay.id} 
                              href="/admin/payments"
                              className="flex items-center justify-between p-2 rounded-xl bg-cream/15 border border-lilac/25 text-[10.5px] font-semibold text-purple-text hover:bg-lavender/10 transition-colors"
                            >
                              <span>{pay.id.toUpperCase()} ({pay.customerName})</span>
                              <span className={`text-[8.5px] font-extrabold uppercase px-2 py-0.5 rounded ${paid ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'}`}>
                                {paid ? 'PAID' : 'SLIP UPLOADED'}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Section 6: Production Overview */}
                <div 
                  className="bg-white border rounded-3xl p-6 shadow-sm space-y-4"
                  style={{ borderColor: '#F3D7FF' }}
                >
                  <h3 className="font-display text-base font-bold text-purple-text">
                    Production Lifecycle
                  </h3>
                  
                  <div className="space-y-2.5">
                    {[
                      { label: 'Pending Review', count: prodPendingReview, color: 'bg-purple-100 text-purple-700' },
                      { label: 'Quoted / Awaiting Pay', count: prodQuoted, color: 'bg-amber-100 text-amber-700' },
                      { label: 'Confirmed (Paid)', count: prodConfirmed, color: 'bg-indigo-100 text-indigo-700' },
                      { label: 'In Production', count: prodInProduction, color: 'bg-emerald-100 text-emerald-700' },
                      { label: 'Ready to Ship', count: prodReadyToShip, color: 'bg-pink-100 text-pink-700' },
                      { label: 'Dispatched', count: prodDispatched, color: 'bg-blue-100 text-blue-700' },
                      { label: 'Completed', count: prodCompleted, color: 'bg-teal-100 text-teal-700' }
                    ].map((step, idx) => (
                      <div key={idx} className="flex justify-between items-center text-xs font-semibold">
                        <div className="flex items-center gap-2 text-purple-text/80">
                          <span className="text-[10px] font-bold text-purple-text/30">0{idx + 1}</span>
                          <span>{step.label}</span>
                        </div>
                        <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${step.color}`}>
                          {step.count}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Section 7: Notifications Preview */}
                <div 
                  className="bg-white border rounded-3xl p-6 shadow-sm space-y-4"
                  style={{ borderColor: '#F3D7FF' }}
                >
                  <div className="flex justify-between items-center">
                    <h3 className="font-display text-base font-bold text-purple-text">
                      Notifications Alert
                    </h3>
                    <Link href="/admin/notifications" className="text-[10px] font-extrabold text-pink-accent hover:underline uppercase">
                      View All
                    </Link>
                  </div>

                  <div className="space-y-2.5">
                    {notifications.length === 0 ? (
                      <div className="text-center py-4 bg-cream/10 border border-dashed border-lilac/30 rounded-2xl">
                        <p className="text-[10px] text-purple-text/45 font-bold uppercase">No notifications</p>
                      </div>
                    ) : (
                      notifications.slice(0, 5).map(noti => (
                        <div 
                          key={noti._id || noti.id}
                          className="p-3 bg-cream/20 border border-lilac/30 rounded-2xl text-[10.5px] font-semibold text-purple-text/90 space-y-0.5"
                        >
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-purple-text">{noti.title}</span>
                            <span className="text-[8px] text-purple-text/40">{new Date(noti.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                          <p className="text-[10px] text-purple-text/60 leading-tight">{noti.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Section 8: Monthly Revenue Report */}
                <div 
                  className="bg-white border rounded-3xl p-6 shadow-sm space-y-4"
                  style={{ borderColor: '#F3D7FF' }}
                >
                  <div>
                    <h3 className="font-display text-xs font-extrabold text-purple-text uppercase tracking-wider flex items-center gap-1.5 mb-3">
                      <span className="p-1.5 rounded-lg bg-pink-accent/10 text-pink-accent">
                        <DollarSign className="h-4 w-4" />
                      </span>
                      Monthly Revenue Report
                    </h3>

                    {/* Month and Year Dropdowns */}
                    <div className="grid grid-cols-2 gap-2 mb-4">
                      <div>
                        <label className="block text-[9px] font-bold text-purple-text/50 uppercase mb-1">Month</label>
                        <select
                          value={selectedMonth}
                          onChange={(e) => setSelectedMonth(Number(e.target.value))}
                          className="w-full bg-cream/20 border border-lilac hover:border-purple-primary text-xs font-bold text-purple-text px-2 py-1.5 rounded-xl outline-none transition-colors cursor-pointer"
                        >
                          {Array.from({ length: 12 }, (_, i) => {
                            const date = new Date(2000, i, 1);
                            return (
                              <option key={i + 1} value={i + 1}>
                                {date.toLocaleString('default', { month: 'long' })}
                              </option>
                            );
                          })}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-purple-text/50 uppercase mb-1">Year</label>
                        <select
                          value={selectedYear}
                          onChange={(e) => setSelectedYear(Number(e.target.value))}
                          className="w-full bg-cream/20 border border-lilac hover:border-purple-primary text-xs font-bold text-purple-text px-2 py-1.5 rounded-xl outline-none transition-colors cursor-pointer"
                        >
                          {Array.from({ length: 5 }, (_, i) => {
                            const y = new Date().getFullYear() - 2 + i;
                            return (
                              <option key={y} value={y}>
                                {y}
                              </option>
                            );
                          })}
                        </select>
                      </div>
                    </div>

                    {/* Revenue Stats */}
                    {loadingIncome ? (
                      <div className="flex h-20 items-center justify-center">
                        <div className="animate-spin h-5 w-5 border-2 border-purple-primary border-t-transparent rounded-full" />
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="bg-gradient-to-br from-[#FDF5FD] to-[#F3E8FF] p-3 rounded-2xl border border-lilac/30">
                          <span className="text-[9px] font-bold text-purple-text/50 uppercase tracking-wide">Report Income</span>
                          <div className="text-base font-extrabold text-purple-primary mt-0.5">
                            LKR {incomeReport.totalIncome.toLocaleString()}
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-1.5 text-center">
                          <div className="bg-emerald-50/50 border border-emerald-100 p-2 rounded-xl">
                            <span className="text-[8px] font-bold text-emerald-600/70 uppercase">Paid</span>
                            <div className="text-xs font-extrabold text-emerald-600">{incomeReport.paidOrdersCount}</div>
                          </div>
                          <div className="bg-amber-50/50 border border-amber-100 p-2 rounded-xl">
                            <span className="text-[8px] font-bold text-amber-600/70 uppercase">Pending</span>
                            <div className="text-xs font-extrabold text-amber-600">{incomeReport.pendingPaymentsCount}</div>
                          </div>
                          <div className="bg-rose-50/50 border border-rose-100 p-2 rounded-xl">
                            <span className="text-[8px] font-bold text-rose-600/70 uppercase">Failed</span>
                            <div className="text-xs font-extrabold text-rose-600">{incomeReport.cancelledOrRejectedCount}</div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 6-Month Income Chart Visual */}
                  <div className="border-t border-lilac/30 pt-3">
                    <span className="text-[9px] font-bold text-purple-text/40 uppercase tracking-wider block mb-2">6-Month Revenue Trend</span>
                    <div className="flex justify-between items-end h-28 pt-2 px-2 border border-lilac/25 rounded-2xl bg-cream/10 relative">
                      {chartData.map((d, i) => (
                        <div key={i} className="flex flex-col items-center gap-1 flex-1 group">
                          {/* Hover tooltip */}
                          <span className="opacity-0 group-hover:opacity-100 bg-purple-text text-white text-[8px] font-bold px-1.5 py-0.5 rounded-md transition-all absolute bottom-12 select-none shadow-sm pointer-events-none z-10 whitespace-nowrap">
                            LKR {d.revenue.toLocaleString()}
                          </span>
                          <div 
                            className="w-5 rounded-t-lg bg-gradient-to-t from-purple-primary/60 to-[#E978A7]/70 hover:from-purple-primary hover:to-[#E978A7] transition-all cursor-pointer"
                            style={{ height: `${(d.revenue / maxRevenue) * 70}%`, minHeight: '4px' }}
                          />
                          <span className="text-[8px] font-bold text-purple-text/60 uppercase mt-1">{d.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={handleDownloadPdf}
                    className="w-full flex items-center justify-center gap-2 py-2.5 bg-gradient-to-r from-purple-primary to-[#8239C4] hover:from-[#8239C4] hover:to-purple-primary text-white text-xs font-bold rounded-xl shadow-sm transition-all transform hover:scale-[1.01] cursor-pointer"
                  >
                    <FileText className="w-4 h-4" />
                    Download Orders PDF
                  </button>
                </div>

              </div>

            </div>

          </div>
        )}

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

