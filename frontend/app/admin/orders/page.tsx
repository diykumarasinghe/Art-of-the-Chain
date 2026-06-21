'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { 
  LayoutDashboard, ShoppingCart, RefreshCw, Layers, Users, ChevronRight,
  ClipboardList, DollarSign, FileText, CheckCircle2, Clock, Calendar, 
  Search, Eye, MessageSquare, Plus, Download, ChevronLeft, ArrowRight, Send
} from 'lucide-react';
import { api } from '@/services/api';
import { Order, OrderStatus } from '@/types';
import { getWhatsAppLink } from '@/utils/whatsapp';

// Import modular components
import AdminLayout from '@/components/admin/AdminLayout';
import AdminOrdersTable from '@/components/admin/AdminOrdersTable';
import OrderDetailsModal from '@/components/orders/OrderDetailsModal';
import OrderStatusBadge from '@/components/orders/OrderStatusBadge';
import OrderStatusDropdown from '@/components/admin/OrderStatusDropdown';

function AdminOrdersContent() {
  const searchParams = useSearchParams();
  const filter = searchParams ? searchParams.get('filter') : null;

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters State
  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange, setDateRange] = useState('');
  const [sortOrder, setSortOrder] = useState('NEWEST');
  const [reviewStatusFilter, setReviewStatusFilter] = useState('ALL');
  const [quoteStatusFilter, setQuoteStatusFilter] = useState('ALL');
  const [quoteValidityFilter, setQuoteValidityFilter] = useState('ALL');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modal State
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const data = await api.getOrders();
      setOrders(data);
    } catch (e) {
      console.error("Failed to load orders", e);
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
      alert(`Order status updated to ${newStatus.replace(/_/g, ' ')} successfully!`);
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
      alert('Order details updated successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to update order details.');
    }
  };

  const handleWhatsAppChat = (order: Order) => {
    const text = `Hi ${order.customerName}, this is Art of the Chain. We are checking details for order ID ${order.id}. Current Status: ${order.status}.`;
    window.open(getWhatsAppLink(text), '_blank');
  };

  const handleResendQuote = (order: Order) => {
    const text = `Hi ${order.customerName}, regarding your custom crochet order "${order.dollType || 'Request'}". Just a friendly reminder that your quote is ready:
- Quoted Amount: LKR ${order.totalAmount.toLocaleString()}
Please log into your dashboard to confirm this quote so we can begin production!`;
    window.open(getWhatsAppLink(text), '_blank');
  };

  const handleViewDetails = (order: Order) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
  };

  // Helper checks
  const checkIsPaid = (order: Order) => {
    const pStatus = order.paymentStatus || order.payment?.status || order.payment?.paymentStatus;
    return pStatus === 'PAID' || ['PAYMENT_COMPLETED', 'CONFIRMED', 'PROCESSING', 'QUALITY_CHECK', 'READY_FOR_PICKUP', 'DISPATCHED', 'DELIVERED'].includes(order.status);
  };

  const getQuoteStatus = (order: Order) => {
    if (order.status === 'REJECTED' || order.status === 'CANCELLED') return 'REJECTED';
    if (order.status === 'PENDING_REVIEW' && (!order.totalAmount || order.totalAmount === 0)) return 'AWAITING_QUOTE';
    if (order.status === 'QUOTE_SENT' || order.status === 'PAYMENT_PENDING') {
      const expiry = order.estimatedDeliveryDate ? new Date(order.estimatedDeliveryDate) : new Date(new Date(order.createdAt).getTime() + 7 * 24 * 60 * 60 * 1000);
      if (expiry.getTime() < Date.now()) return 'EXPIRED';
      return 'QUOTE_SENT';
    }
    return 'ACCEPTED';
  };

  // CSV Exporter
  const handleExportCSV = (type: string) => {
    const headers = ['Order ID', 'Customer Name', 'Phone', 'Date Placed', 'Total Amount', 'Status'];
    const rows = orders.map(o => [
      o.id,
      `"${o.customerName}"`,
      o.customerPhone,
      new Date(o.createdAt).toLocaleDateString(),
      o.totalAmount,
      o.status
    ]);
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `art_of_the_chain_${type.toLowerCase()}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // RENDER PENDING REVIEWS VIEW (filter === 'PENDING_REVIEW')
  if (filter === 'PENDING_REVIEW') {
    // Computations
    const pendingOrders = orders.filter(o => o.status === 'PENDING_REVIEW');
    const totalPending = pendingOrders.length;
    
    const now = new Date();
    const newToday = pendingOrders.filter(o => {
      const diffHours = (now.getTime() - new Date(o.createdAt).getTime()) / (1000 * 60 * 60);
      return diffHours <= 24;
    }).length;

    const reviewed = orders.filter(o => o.status !== 'PENDING_REVIEW').length;
    const convertedToQuote = orders.filter(o => !['PENDING_REVIEW', 'REJECTED', 'CANCELLED'].includes(o.status)).length;

    // Apply filters
    const filteredPending = pendingOrders.filter(order => {
      const matchesSearch = 
        order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.customerPhone.includes(searchQuery);

      let matchesDate = true;
      if (dateRange) {
        matchesDate = new Date(order.createdAt) >= new Date(dateRange);
      }

      return matchesSearch && matchesDate;
    }).sort((a, b) => {
      if (sortOrder === 'NEWEST') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });

    // Pagination
    const totalItems = filteredPending.length;
    const totalPages = Math.max(Math.ceil(totalItems / pageSize), 1);
    const startIndex = (currentPage - 1) * pageSize;
    const paginatedPending = filteredPending.slice(startIndex, startIndex + pageSize);

    return (
      <AdminLayout>
        <div className="max-w-6xl mx-auto space-y-8">
          
          {/* Header Banner */}
          <div className="relative overflow-hidden rounded-3xl p-6 sm:p-8 border border-lilac/50 bg-gradient-to-r from-[#F5EAF8] via-[#EFE3FF] to-[#FFFFFF] shadow-sm flex flex-col lg:flex-row justify-between items-center gap-6">
            <div style={{ position: 'absolute', top: '-60px', left: '-60px', width: '240px', height: '240px', background: 'radial-gradient(circle, rgba(253,234,243,0.5) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4.5 w-full lg:w-auto relative z-10">
              <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center border border-lilac/30 shadow-xs flex-shrink-0 text-purple-primary">
                <ClipboardList className="h-8 w-8" />
              </div>
              <div>
                <span className="text-pink-accent text-xs font-bold uppercase tracking-wider block">PENDING REVIEW QUEUE 📋</span>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-purple-text mt-0.5 leading-tight">Manage Reviews</h1>
                <p className="text-xs text-purple-text/60 font-semibold mt-1">
                  Review new custom order requests, customer details, and attachments before sending quotations.
                </p>
                <div className="mt-3.5 flex gap-2">
                  <button 
                    onClick={fetchOrders}
                    className="flex items-center gap-1.5 px-4.5 py-2 bg-purple-primary text-white text-[11px] font-bold rounded-full shadow-md hover:opacity-90 active:scale-95 transition-all cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Refresh Queue
                  </button>
                </div>
              </div>
            </div>

            <div className="hidden xl:block relative w-24 h-24 rounded-full overflow-hidden border-3 border-white shadow-md flex-shrink-0 z-10">
              <img src="/admin/pending_reviews.png" alt="Review previews" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).src = '/logo/logo.jpeg'; }} />
            </div>

            {/* Banner Stats Cards */}
            <div className="w-full lg:w-auto bg-white/70 border border-lilac/50 backdrop-blur-xs rounded-2xl p-4 space-y-2 text-[11px] font-bold text-purple-text relative z-10 min-w-[200px]">
              <div className="flex justify-between items-center">
                <span className="text-purple-text/50">Total Pending</span>
                <span>{totalPending}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-purple-text/50">New Today</span>
                <span className="text-purple-primary">{newToday}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-purple-text/50">Reviewed</span>
                <span>{reviewed}</span>
              </div>
              <div className="flex justify-between items-center border-t border-lilac/30 pt-1.5 mt-1">
                <span className="text-purple-text/50">Converted to Quote</span>
                <span className="text-pink-accent">{convertedToQuote}</span>
              </div>
            </div>
          </div>

          {/* Filters Card */}
          <div className="bg-white border rounded-[28px] p-5 shadow-2xs space-y-4" style={{ borderColor: '#F3D7FF' }}>
            <div className="flex flex-wrap items-center gap-4">
              
              <div className="flex-1 min-w-[220px] relative">
                <Search className="absolute left-3.5 top-3 h-4.5 w-4.5 text-purple-text/40" />
                <input 
                  type="text"
                  placeholder="Search by Order ID, Name or Phone..."
                  value={searchQuery}
                  onChange={e => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-lilac text-xs font-semibold text-purple-text bg-white outline-none focus:border-purple-primary placeholder:text-purple-text/30"
                />
              </div>

              <div className="w-40">
                <label className="block text-[9px] font-extrabold text-purple-text/40 uppercase mb-1 tracking-wider">Date Range</label>
                <input 
                  type="date"
                  value={dateRange}
                  onChange={e => { setDateRange(e.target.value); setCurrentPage(1); }}
                  className="w-full bg-white border border-lilac text-xs font-bold text-purple-text px-3 py-2 rounded-xl outline-none"
                />
              </div>

              <div className="w-40">
                <label className="block text-[9px] font-extrabold text-purple-text/40 uppercase mb-1 tracking-wider">Sort By</label>
                <select
                  value={sortOrder}
                  onChange={e => setSortOrder(e.target.value)}
                  className="w-full bg-white border border-lilac text-xs font-bold text-purple-text px-3 py-2 rounded-xl cursor-pointer outline-none"
                >
                  <option value="NEWEST">Newest First</option>
                  <option value="OLDEST">Oldest First</option>
                </select>
              </div>

              <button
                onClick={() => handleExportCSV('Reviews')}
                className="px-5 py-2.5 bg-lavender/30 hover:bg-lavender/40 border border-lilac text-purple-primary text-xs font-bold rounded-2xl shadow-2xs transition-all flex items-center gap-1.5 self-end cursor-pointer"
              >
                <Download className="h-4 w-4" />
                Export
              </button>
            </div>
          </div>

          {/* Table Container */}
          <div className="bg-white border rounded-[32px] overflow-hidden shadow-xs" style={{ borderColor: '#F3D7FF' }}>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b text-purple-text/50 font-bold uppercase tracking-wider bg-cream/35" style={{ borderColor: '#F3D7FF' }}>
                    <th className="p-4 font-semibold">Order ID</th>
                    <th className="p-4 font-semibold">Customer Details</th>
                    <th className="p-4 font-semibold">Line Items</th>
                    <th className="p-4 font-semibold">Request Details</th>
                    <th className="p-4 font-semibold">Attachments</th>
                    <th className="p-4 font-semibold">Submitted</th>
                    <th className="p-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="font-medium text-purple-text">
                  {paginatedPending.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-12 text-purple-text/45 font-bold uppercase">No pending reviews found.</td>
                    </tr>
                  ) : (
                    paginatedPending.map(order => {
                      const createdDate = new Date(order.createdAt);
                      const isNew = (now.getTime() - createdDate.getTime()) / (1000 * 60 * 60) <= 24;
                      const isToday = createdDate.toDateString() === now.toDateString();
                      const isYesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000).toDateString() === createdDate.toDateString();

                      // Request details snippet
                      const color = order.colors || 'Mixed';
                      const size = order.size || 'Medium (~15-20cm)';
                      const note = order.specialNotes || 'None';

                      return (
                        <tr key={order.id} className="border-b last:border-b-0 hover:bg-cream/10" style={{ borderColor: '#F3D7FF/30' }}>
                          <td className="p-4">
                            <span className="font-bold block">{order.id.toUpperCase()}</span>
                            {isNew && (
                              <span className="px-2 py-0.5 bg-[#EFE3FF] text-purple-primary font-bold text-[8px] rounded-full uppercase tracking-wider mt-1 inline-block">New</span>
                            )}
                          </td>
                          <td className="p-4">
                            <div className="font-bold">{order.customerName}</div>
                            <div className="text-[10px] text-purple-text/50 flex items-center gap-1">
                              <span>{order.customerPhone}</span>
                              <a href={`https://wa.me/${order.customerPhone.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer" className="text-green-500">💬</a>
                            </div>
                            <div className="text-[10px] text-purple-text/50 truncate max-w-[140px]">{order.customerEmail}</div>
                          </td>
                                                  <td className="p-4">
                            <div className="flex items-center gap-2.5">
                              <img 
                                src={order.referenceImages?.[0] || '/logo/logo.jpeg'} 
                                alt="Doll" 
                                className="w-10 h-10 rounded-xl object-cover border border-lilac/30 flex-shrink-0"
                                onError={(e) => { (e.target as HTMLImageElement).src = '/logo/logo.jpeg'; }}
                              />
                              <div>
                                <div className="font-bold text-[11px] text-purple-text/90 leading-tight">{order.dollType || 'Custom Doll'}</div>
                                <div className="text-[9px] text-purple-text/50 font-bold mt-0.5">Qty: 1</div>
                              </div>
                            </div>
                          </td>
                          <td className="p-4 text-[10.5px] leading-relaxed text-purple-text/80">
                            <div><span className="text-purple-text/50">Color:</span> {color}</div>
                            <div><span className="text-purple-text/50">Size:</span> {size}</div>
                            {order.accessories && <div><span className="text-purple-text/50">Acc:</span> {order.accessories}</div>}
                            <div className="truncate max-w-[130px]"><span className="text-purple-text/50">Note:</span> {note}</div>
                            <button
                              onClick={() => handleViewDetails(order)}
                              className="text-pink-accent hover:underline font-bold text-[9.5px] block mt-1.5 cursor-pointer text-left"
                            >
                              View More
                            </button>
                          </td>
                          <td className="p-4">
                            {order.referenceImages && order.referenceImages.length > 0 ? (
                              <div className="flex gap-1.5 items-center">
                                {order.referenceImages.slice(0, 2).map((img, i) => (
                                  <img 
                                    key={i}
                                    src={img.startsWith('http') ? img : `/uploads/${img}`} 
                                    alt="Attachment" 
                                    className="w-10 h-10 rounded-xl object-cover border border-lilac/30 cursor-pointer hover:opacity-95 transition-opacity"
                                    onError={(e) => { (e.target as HTMLImageElement).src = '/logo/logo.jpeg'; }}
                                    onClick={() => handleViewDetails(order)}
                                  />
                                ))}
                                {order.referenceImages.length > 2 && (
                                  <span className="h-10 w-10 rounded-xl flex items-center justify-center font-extrabold text-[10px] text-purple-primary bg-[#EFE3FF] border border-lilac/30 flex-shrink-0">
                                    +{order.referenceImages.length - 2}
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="text-purple-text/40 font-bold text-[9px] uppercase">None</span>
                            )}
                          </td>
                          <td className="p-4 text-[10.5px]">
                            <div className="font-bold text-purple-text/80">{createdDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
                            <div className="text-[9.5px] text-purple-text/45 mt-0.5">{createdDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}</div>
                            {isToday && (
                              <span className="text-[9px] font-extrabold text-pink-accent mt-1.5 block">Today</span>
                            )}
                            {isYesterday && (
                              <span className="text-[9px] font-extrabold text-[#9B4DE0] mt-1.5 block">Yesterday</span>
                            )}
                          </td>
                          <td className="p-4 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => handleViewDetails(order)}
                                className="h-7 w-7 rounded-full bg-lavender/25 border border-lilac hover:bg-lavender/50 flex items-center justify-center text-purple-text cursor-pointer transition-colors"
                                title="Quick View"
                              >
                                <Eye className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleViewDetails(order)}
                                className="px-4 py-2 bg-purple-primary hover:opacity-90 text-white rounded-xl text-[10px] font-bold cursor-pointer transition-all"
                              >
                                Review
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

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="px-6 py-4 bg-cream/10 border-t flex flex-col sm:flex-row justify-between items-center gap-4" style={{ borderColor: '#F3D7FF' }}>
                <span className="text-[10px] font-bold text-purple-text/50 uppercase">
                  Showing {startIndex + 1} to {Math.min(startIndex + pageSize, totalItems)} of {totalItems} reviews
                </span>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <button
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      className="h-8 w-8 rounded-xl border border-lilac flex items-center justify-center text-purple-text hover:bg-lavender/30 disabled:opacity-40 cursor-pointer transition-colors"
                    >
                      <ChevronLeft className="h-4.5 w-4.5" />
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`h-8 w-8 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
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
                      className="h-8 w-8 rounded-xl border border-lilac flex items-center justify-center text-purple-text hover:bg-lavender/30 disabled:opacity-40 cursor-pointer transition-colors"
                    >
                      <ChevronRight className="h-4.5 w-4.5" />
                    </button>
                  </div>
                  <select
                    value={pageSize}
                    onChange={e => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
                    className="bg-white border border-lilac text-xs font-bold text-purple-text px-2 py-1.5 rounded-xl cursor-pointer"
                  >
                    <option value={5}>5 / page</option>
                    <option value={10}>10 / page</option>
                    <option value={20}>20 / page</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modal details */}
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

  // RENDER QUOTATIONS VIEW (filter === 'QUOTED')
  if (filter === 'QUOTED') {
    // Computations
    const totalQuotes = orders.filter(o => getQuoteStatus(o) !== 'REJECTED').length;
    const awaitingQuoteCount = orders.filter(o => getQuoteStatus(o) === 'AWAITING_QUOTE').length;
    const quotesSentCount = orders.filter(o => getQuoteStatus(o) === 'QUOTE_SENT').length;
    const expiredCount = orders.filter(o => getQuoteStatus(o) === 'EXPIRED').length;
    const acceptedQuotesCount = orders.filter(o => getQuoteStatus(o) === 'ACCEPTED').length;

    // Apply filters
    const filteredQuotes = orders.filter(order => {
      const matchesSearch = 
        order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.customerPhone.includes(searchQuery);

      const qStatus = getQuoteStatus(order);
      let matchesStatus = true;
      if (quoteStatusFilter !== 'ALL') {
        if (quoteStatusFilter === 'AWAITING') matchesStatus = qStatus === 'AWAITING_QUOTE';
        else if (quoteStatusFilter === 'SENT') matchesStatus = qStatus === 'QUOTE_SENT';
        else if (quoteStatusFilter === 'EXPIRED') matchesStatus = qStatus === 'EXPIRED';
        else if (quoteStatusFilter === 'ACCEPTED') matchesStatus = qStatus === 'ACCEPTED';
      }

      return matchesSearch && matchesStatus;
    }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    // Pagination
    const totalItems = filteredQuotes.length;
    const totalPages = Math.max(Math.ceil(totalItems / pageSize), 1);
    const startIndex = (currentPage - 1) * pageSize;
    const paginatedQuotes = filteredQuotes.slice(startIndex, startIndex + pageSize);

    return (
      <AdminLayout>
        <div className="max-w-6xl mx-auto space-y-8">
          
          {/* Header Banner */}
          <div className="relative overflow-hidden rounded-3xl p-6 sm:p-8 border border-lilac/50 bg-gradient-to-r from-[#F5EAF8] via-[#EFE3FF] to-[#FFFFFF] shadow-sm flex flex-col lg:flex-row justify-between items-center gap-6">
            <div style={{ position: 'absolute', top: '-60px', left: '-60px', width: '240px', height: '240px', background: 'radial-gradient(circle, rgba(253,234,243,0.5) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4.5 w-full lg:w-auto relative z-10">
              <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center border border-lilac/30 shadow-xs flex-shrink-0 text-purple-primary">
                <DollarSign className="h-8 w-8" />
              </div>
              <div>
                <span className="text-pink-accent text-xs font-bold uppercase tracking-wider block">WHATSAPP SHIPPING QUEUE 📦</span>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-purple-text mt-0.5 leading-tight">Manage Quotations</h1>
                <p className="text-xs text-purple-text/60 font-semibold mt-1">
                  Create, send, and manage custom order quotations.
                </p>
                <div className="mt-3.5 flex gap-2">
                  <button 
                    onClick={fetchOrders}
                    className="flex items-center gap-1.5 px-4.5 py-2 bg-purple-primary text-white text-[11px] font-bold rounded-full shadow-md hover:opacity-90 active:scale-95 transition-all cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Refresh Queue
                  </button>
                </div>
              </div>
            </div>

            <div className="hidden xl:block relative w-24 h-24 rounded-full overflow-hidden border-3 border-white shadow-md flex-shrink-0 z-10">
              <img src="/admin/manage_quotations.png" alt="Quotes preview" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).src = '/logo/logo.jpeg'; }} />
            </div>

            {/* Quick Links inside Banner */}
            <div className="flex flex-col gap-2 w-full lg:w-auto relative z-10">
              {[
                { label: 'Console Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
                { label: 'Products Catalog', href: '/admin/products', icon: Layers },
                { label: 'Customers View', href: '/admin/customers', icon: Users }
              ].map((link, idx) => {
                const LinkIcon = link.icon;
                return (
                  <Link 
                    key={idx}
                    href={link.href}
                    className="flex items-center justify-between px-4 py-2 bg-white border border-lilac hover:bg-lavender/10 text-purple-text text-[11px] font-bold rounded-xl shadow-2xs min-w-[190px] transition-all hover:scale-[1.01]"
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

          {/* Cards metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { label: 'Total Quotes', value: totalQuotes, desc: 'All time quotes', icon: FileText, bg: '#EFE3FF', border: '#F3D7FF', color: '#9B4DE0' },
              { label: 'Awaiting Quote', value: awaitingQuoteCount, desc: 'Orders waiting quote', icon: Clock, bg: '#FFF2CC', border: '#FFEFA6', color: '#B45309' },
              { label: 'Quotes Sent', value: quotesSentCount, desc: 'Quotes sent to customers', icon: Send, bg: '#E6F9F3', border: '#C6F6D5', color: '#059669' },
              { label: 'Expired Quotes', value: expiredCount, desc: 'Needs follow up', icon: Clock, bg: '#DBEAFE', border: '#BFDBFE', color: '#3B82F6' },
              { label: 'Accepted Quotes', value: acceptedQuotesCount, desc: 'Converted to orders', icon: CheckCircle2, bg: '#FDEAF3', border: '#FCD4E8', color: '#E978A7' }
            ].map((card, idx) => {
              const Icon = card.icon;
              return (
                <div key={idx} className="bg-white border rounded-3xl p-5 flex items-center gap-3.5 shadow-xs" style={{ borderColor: card.border }}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: card.bg, color: card.color }}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-purple-text/50 uppercase tracking-wide">{card.label}</span>
                    <div className="text-base font-extrabold text-purple-text mt-0.5">{card.value}</div>
                    <span className="text-[8px] text-purple-text/40 font-bold block mt-0.5">{card.desc}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Filters Card */}
          <div className="bg-white border rounded-[28px] p-5 shadow-2xs space-y-4" style={{ borderColor: '#F3D7FF' }}>
            <div className="flex flex-wrap items-center gap-4">
              
              <div className="flex-1 min-w-[220px] relative">
                <Search className="absolute left-3.5 top-3 h-4.5 w-4.5 text-purple-text/40" />
                <input 
                  type="text"
                  placeholder="Search by Order ID, Customer or Phone..."
                  value={searchQuery}
                  onChange={e => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-lilac text-xs font-semibold text-purple-text bg-white outline-none focus:border-purple-primary placeholder:text-purple-text/30"
                />
              </div>

              <div className="w-44">
                <label className="block text-[9px] font-extrabold text-purple-text/40 uppercase mb-1 tracking-wider">Quote Status</label>
                <select
                  value={quoteStatusFilter}
                  onChange={e => { setQuoteStatusFilter(e.target.value); setCurrentPage(1); }}
                  className="w-full bg-white border border-lilac text-xs font-bold text-purple-text px-3 py-2.5 rounded-xl cursor-pointer outline-none"
                >
                  <option value="ALL">All Status</option>
                  <option value="AWAITING">Awaiting Quote</option>
                  <option value="SENT">Quote Sent</option>
                  <option value="EXPIRED">Expired</option>
                  <option value="ACCEPTED">Accepted</option>
                </select>
              </div>

              <button
                onClick={() => handleExportCSV('Quotations')}
                className="px-5 py-2.5 bg-lavender/30 hover:bg-lavender/40 border border-lilac text-purple-primary text-xs font-bold rounded-2xl shadow-2xs transition-all flex items-center gap-1.5 self-end cursor-pointer"
              >
                <Download className="h-4 w-4" />
                Export
              </button>
            </div>
          </div>

          {/* Table Card */}
          <div className="bg-white border rounded-[32px] overflow-hidden shadow-xs" style={{ borderColor: '#F3D7FF' }}>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b text-purple-text/50 font-bold uppercase tracking-wider bg-cream/35" style={{ borderColor: '#F3D7FF' }}>
                    <th className="p-4 font-semibold">Quote ID</th>
                    <th className="p-4 font-semibold">Order ID</th>
                    <th className="p-4 font-semibold">Customer Details</th>
                    <th className="p-4 font-semibold">Line Items</th>
                    <th className="p-4 font-semibold">Quote Amount</th>
                    <th className="p-4 font-semibold">Valid Until</th>
                    <th className="p-4 font-semibold">Status</th>
                    <th className="p-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="font-medium text-purple-text">
                  {paginatedQuotes.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="text-center py-12 text-purple-text/45 font-bold uppercase">No quotations found.</td>
                    </tr>
                  ) : (
                    paginatedQuotes.map((order, idx) => {
                      const qStatus = getQuoteStatus(order);
                      const qId = `QT-${new Date(order.createdAt).toISOString().slice(0, 10).replace(/-/g, '')}-${(1000 + idx).toString().slice(1)}`;

                      const itemSummary = order.items && order.items.length > 0
                        ? order.items.map(it => `${it.name} x ${it.quantity}`).join(', ')
                        : order.dollType
                        ? `Custom Doll (${order.dollType})`
                        : 'Custom Crochet instruction';

                      // Expiry calculations
                      const quoteExpiry = order.estimatedDeliveryDate 
                        ? new Date(order.estimatedDeliveryDate) 
                        : new Date(new Date(order.createdAt).getTime() + 7 * 24 * 60 * 60 * 1000);
                      const diffTime = quoteExpiry.getTime() - Date.now();
                      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                      return (
                        <tr key={order.id} className="border-b last:border-b-0 hover:bg-cream/10" style={{ borderColor: '#F3D7FF/30' }}>
                          <td className="p-4 font-bold text-purple-text/80">{qId}</td>
                          <td className="p-4 font-bold">{order.id.toUpperCase()}</td>
                          <td className="p-4">
                            <div className="font-bold">{order.customerName}</div>
                            <div className="text-[10px] text-purple-text/50 flex items-center gap-1.5 mt-0.5">
                              <span>{order.customerPhone}</span>
                              <a href={`https://wa.me/${order.customerPhone.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer" className="text-green-500">💬</a>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="font-bold text-[11px] leading-tight">{itemSummary}</div>
                            <div className="text-[9px] text-purple-text/45 font-bold mt-0.5">Qty: 1</div>
                          </td>
                          <td className="p-4 font-bold text-purple-primary">
                            {order.totalAmount > 0 ? `LKR ${order.totalAmount.toLocaleString()}` : '-'}
                          </td>
                          <td className="p-4">
                            {qStatus === 'AWAITING_QUOTE' ? (
                              <span className="text-purple-text/40 font-bold text-[10px]">-</span>
                            ) : (
                              <>
                                <div className="font-bold text-[10px]">{quoteExpiry.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
                                {qStatus === 'EXPIRED' ? (
                                  <span className="text-rose-500 font-extrabold text-[9px] block">Expired</span>
                                ) : diffDays === 0 ? (
                                  <span className="text-amber-500 font-extrabold text-[9px] block">Today</span>
                                ) : (
                                  <span className="text-emerald-600 font-extrabold text-[9px] block">{diffDays} days left</span>
                                )}
                              </>
                            )}
                          </td>
                          <td className="p-4">
                            <span className={`text-[9.5px] font-extrabold px-2.5 py-1 rounded-full border uppercase tracking-wider ${
                              qStatus === 'AWAITING_QUOTE'
                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                : qStatus === 'QUOTE_SENT'
                                ? 'bg-blue-50 text-blue-700 border-blue-200'
                                : qStatus === 'EXPIRED'
                                ? 'bg-rose-50 text-rose-500 border-rose-200'
                                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            }`}>
                              {qStatus.replace(/_/g, ' ')}
                            </span>
                          </td>
                          <td className="p-4 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => handleViewDetails(order)}
                                className="h-7 w-7 rounded-full bg-lavender/25 border border-lilac hover:bg-lavender/50 flex items-center justify-center text-purple-text cursor-pointer transition-colors"
                                title="View details"
                              >
                                <Eye className="h-4 w-4" />
                              </button>

                              {qStatus === 'AWAITING_QUOTE' ? (
                                <button
                                  onClick={() => handleViewDetails(order)}
                                  className="inline-flex items-center gap-1 px-4 py-2 border border-purple-primary text-purple-primary hover:bg-lavender/10 text-[10px] font-bold rounded-xl cursor-pointer transition-colors"
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                  Create Quote
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleResendQuote(order)}
                                  className="inline-flex items-center gap-1 px-4 py-2 border border-pink-accent text-pink-accent hover:bg-pink-light/10 text-[10px] font-bold rounded-xl cursor-pointer transition-colors"
                                >
                                  <Send className="h-3.5 w-3.5" />
                                  Resend Quote
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="px-6 py-4 bg-cream/10 border-t flex flex-col sm:flex-row justify-between items-center gap-4" style={{ borderColor: '#F3D7FF' }}>
                <span className="text-[10px] font-bold text-purple-text/50 uppercase">
                  Showing {startIndex + 1} to {Math.min(startIndex + pageSize, totalItems)} of {totalItems} quotations
                </span>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <button
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      className="h-8 w-8 rounded-xl border border-lilac flex items-center justify-center text-purple-text hover:bg-lavender/30 disabled:opacity-40 cursor-pointer transition-colors"
                    >
                      <ChevronLeft className="h-4.5 w-4.5" />
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`h-8 w-8 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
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
                      className="h-8 w-8 rounded-xl border border-lilac flex items-center justify-center text-purple-text hover:bg-lavender/30 disabled:opacity-40 cursor-pointer transition-colors"
                    >
                      <ChevronRight className="h-4.5 w-4.5" />
                    </button>
                  </div>
                  <select
                    value={pageSize}
                    onChange={e => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
                    className="bg-white border border-lilac text-xs font-bold text-purple-text px-2 py-1.5 rounded-xl cursor-pointer"
                  >
                    <option value={5}>5 / page</option>
                    <option value={10}>10 / page</option>
                    <option value={20}>20 / page</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modal details */}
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

  // DEFAULT VIEW: STANDARD ORDERS QUEUE
  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customerPhone.includes(searchQuery);

    let matchesFilter = true;
    if (filter) {
      if (filter === 'PROCESSING') {
        matchesFilter = ['PROCESSING', 'QUALITY_CHECK', 'READY_FOR_PICKUP'].includes(order.status);
      } else {
        matchesFilter = order.status === filter;
      }
    }

    return matchesSearch && matchesFilter;
  });

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Standard banner */}
        <div className="relative overflow-hidden rounded-3xl p-6 sm:p-8 border border-lilac/50 bg-gradient-to-r from-[#F5EAF8] via-[#EFE3FF] to-[#FFFFFF] shadow-sm flex flex-col lg:flex-row justify-between items-center gap-6">
          <div style={{ position: 'absolute', top: '-60px', left: '-60px', width: '240px', height: '240px', background: 'radial-gradient(circle, rgba(253,234,243,0.5) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4.5 w-full lg:w-auto relative z-10">
            <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center border border-lilac/30 shadow-xs flex-shrink-0">
              <ShoppingCart className="h-7 w-7 text-purple-primary" />
            </div>
            <div>
              <span className="text-pink-accent text-xs font-bold uppercase tracking-wider block">WHATSAPP SHIPPING QUEUE 📦</span>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-purple-text mt-0.5 leading-tight">Manage Fulfillments</h1>
              <p className="text-xs text-purple-text/60 font-semibold mt-1">
                Track custom instructions, update statuses, and coordinate WhatsApp conversations.
              </p>
              <div className="mt-3.5 flex gap-2">
                <button 
                  onClick={fetchOrders}
                  className="flex items-center gap-1.5 px-5 py-2.5 bg-purple-primary text-white text-xs font-bold rounded-full shadow-md hover:opacity-90 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                >
                  <RefreshCw className="h-4 w-4" />
                  Refresh Queue
                </button>
              </div>
            </div>
          </div>

          <div className="hidden xl:block relative w-24 h-24 rounded-full overflow-hidden border-3 border-white shadow-md flex-shrink-0 z-10">
            <img src="/admin/manage_fulfillments.png" alt="Fulfillments" className="w-full h-full object-cover" />
          </div>

          <div className="flex flex-col gap-2 w-full lg:w-auto relative z-10">
            {[
              { label: 'Console Dashboard', href: '/admin', icon: LayoutDashboard },
              { label: 'Products Catalog', href: '/admin/products', icon: Layers },
              { label: 'Customers View', href: '/admin/customers', icon: Users }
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
          <AdminOrdersTable 
            orders={filteredOrders}
            onStatusChange={handleStatusChange}
            onWhatsAppChat={handleWhatsAppChat}
            onViewDetails={handleViewDetails}
            onUpdateOrderDetails={handleUpdateOrderDetails}
          />
        )}

      </div>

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

export default function AdminOrdersPage() {
  return (
    <Suspense fallback={
      <div className="flex h-screen items-center justify-center bg-white">
        <div className="font-bold text-purple-text">Loading Orders Panel...</div>
      </div>
    }>
      <AdminOrdersContent />
    </Suspense>
  );
}
