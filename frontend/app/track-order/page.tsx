'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, Compass, Calendar, ShoppingBag, Phone, MapPin, CheckCircle2 } from 'lucide-react';
import { api } from '@/services/api';
import { Order, OrderStatus } from '@/types';
import OrderStatusBadge from '@/components/orders/OrderStatusBadge';

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const [orderIdInput, setOrderIdInput] = useState('');
  const [searchedOrder, setSearchedOrder] = useState<Order | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Auto search if search parameter is in URL
  useEffect(() => {
    const idParam = searchParams.get('id');
    if (idParam) {
      setOrderIdInput(idParam);
      handleSearch(idParam);
    }
  }, [searchParams]);

  const handleSearch = async (targetId: string) => {
    const cleanId = targetId.trim().toLowerCase();
    if (!cleanId) return;

    setLoading(true);
    setErrorMsg('');
    setSearchedOrder(null);

    try {
      const allOrders = await api.getOrders();
      const match = allOrders.find(o => o.id.toLowerCase() === cleanId);
      
      if (match) {
        setSearchedOrder(match);
      } else {
        setErrorMsg(`We couldn't find any order with ID "${targetId.toUpperCase()}". Please check your Order ID and try again.`);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('An error occurred while fetching order details.');
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(orderIdInput);
  };

  // Timeline status steps mapping
  const timelineMilestones = [
    { status: 'PENDING_REVIEW', label: 'Pending Review', desc: 'Awaiting admin review' },
    { status: 'QUOTE_SENT', label: 'Quote Sent', desc: 'Personalized quote offered' },
    { status: 'PROCESSING', label: 'Processing', desc: 'Crafting amigurumi stitches' },
    { status: 'READY_FOR_PICKUP', label: 'Ready', desc: 'Passed quality check' },
    { status: 'DISPATCHED', label: 'Dispatched', desc: 'In transit with courier' },
    { status: 'DELIVERED', label: 'Delivered', desc: 'Arrived at destination' },
  ];

  // Helper to determine milestone state
  const getMilestoneState = (milestoneStatus: string, currentStatus: OrderStatus) => {
    // Status hierarchy index map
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

    const currentIdx = hierarchy.indexOf(currentStatus);
    const milestoneIdx = hierarchy.indexOf(milestoneStatus);

    if (currentStatus === 'REJECTED' || currentStatus === 'CANCELLED') {
      return 'inactive';
    }

    if (currentStatus === milestoneStatus) {
      return 'active';
    }

    // Treat PAYMENT_PENDING and PAYMENT_COMPLETED as between QUOTE_SENT and PROCESSING
    if (milestoneStatus === 'PENDING_REVIEW' && currentIdx >= 0) return 'completed';
    if (milestoneStatus === 'QUOTE_SENT' && currentIdx >= 1) return 'completed';
    if (milestoneStatus === 'PROCESSING' && currentIdx >= 4) return 'completed';
    if (milestoneStatus === 'READY_FOR_PICKUP' && currentIdx >= 6) return 'completed';
    if (milestoneStatus === 'DISPATCHED' && currentIdx >= 7) return 'completed';
    if (milestoneStatus === 'DELIVERED' && currentIdx >= 8) return 'completed';

    return 'upcoming';
  };

  return (
    <div className="bg-white min-h-screen py-10 px-6">
      <div className="max-w-3xl mx-auto space-y-8">
        
        {/* Header Title */}
        <div className="text-center max-w-xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 bg-pink-light border border-pink-accent/25 px-4 py-1.5 rounded-full text-xs font-bold text-pink-accent">
            <Compass className="h-3.5 w-3.5 text-pink-accent" />
            Order Tracker
          </div>
          <h1 className="font-display text-3xl font-extrabold text-purple-text">
            Track Your Custom Order
          </h1>
          <p className="text-xs font-semibold text-purple-text/60">
            Enter your unique Order Reference ID (e.g. ord-1002) to view amigurumi crafting progress and delivery updates.
          </p>
        </div>

        {/* Search Form Card */}
        <div 
          className="bg-white border rounded-3xl p-6 shadow-sm max-w-xl mx-auto"
          style={{ borderColor: '#F3D7FF' }}
        >
          <form onSubmit={handleFormSubmit} className="flex gap-2">
            <input 
              type="text" 
              placeholder="Enter Order ID (e.g., ord-1001)" 
              value={orderIdInput}
              onChange={e => setOrderIdInput(e.target.value)}
              className="flex-1 rounded-xl border border-lilac bg-white px-4 py-3.5 text-xs text-purple-text font-bold outline-none focus:border-purple-primary transition-colors"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-purple-primary text-white font-bold text-xs px-6 py-3.5 rounded-xl hover:opacity-90 active:scale-95 transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
            >
              <Search className="h-4 w-4" />
              {loading ? 'Searching...' : 'Track'}
            </button>
          </form>
          {errorMsg && (
            <p className="text-[11px] font-bold text-red-500 mt-3 text-center leading-normal">
              {errorMsg}
            </p>
          )}
        </div>

        {/* Display Tracked Order Details */}
        {searchedOrder && (
          <div className="space-y-6 animate-fadeIn">
            
            {/* Summary card */}
            <div 
              className="bg-white border rounded-[32px] p-6 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-6"
              style={{ borderColor: '#F3D7FF' }}
            >
              <div className="space-y-1">
                <span className="text-[9px] font-bold text-purple-text/45 uppercase tracking-wider block">Tracking ID</span>
                <div className="font-display font-extrabold text-purple-text text-lg">
                  {searchedOrder.id.toUpperCase()}
                </div>
                <div className="pt-1.5">
                  <OrderStatusBadge status={searchedOrder.status} />
                </div>
              </div>
              
              <div className="space-y-1 sm:border-l sm:pl-6 border-lilac/30">
                <span className="text-[9px] font-bold text-purple-text/45 uppercase tracking-wider block">Estimated Date</span>
                <div className="font-display font-bold text-purple-text text-sm flex items-center gap-1.5 mt-0.5">
                  <Calendar className="h-4 w-4 text-purple-primary" />
                  {searchedOrder.estimatedDeliveryDate 
                    ? new Date(searchedOrder.estimatedDeliveryDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
                    : 'Awaiting Quote review'
                  }
                </div>
              </div>

              <div className="space-y-1 sm:border-l sm:pl-6 border-lilac/30">
                <span className="text-[9px] font-bold text-purple-text/45 uppercase tracking-wider block">Total Quote Amount</span>
                <div className="font-display font-extrabold text-purple-primary text-base mt-0.5">
                  {searchedOrder.totalAmount > 0 
                    ? `LKR ${searchedOrder.totalAmount.toLocaleString()}`
                    : 'Awaiting Quote'
                  }
                </div>
                <span className="text-[9px] font-bold block text-purple-text/40">
                  {searchedOrder.status === 'PENDING_REVIEW' ? 'Reviewing specs' : (searchedOrder.paymentVerified ? 'Payment verified ✓' : 'Awaiting payment')}
                </span>
              </div>
            </div>

            {/* Custom order detail fields card if exists */}
            {searchedOrder.dollType && (
              <div 
                className="bg-cream/10 border rounded-[32px] p-6 shadow-xs space-y-4"
                style={{ borderColor: '#F3D7FF' }}
              >
                <h3 className="font-display text-sm font-extrabold text-purple-text uppercase tracking-wider border-b pb-2" style={{ borderColor: '#F3D7FF' }}>
                  Custom Specifications
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold text-purple-text/80">
                  <div><b>Doll Type:</b> {searchedOrder.dollType}</div>
                  <div><b>Size:</b> {searchedOrder.size || 'Medium'}</div>
                  <div><b>Colors:</b> {searchedOrder.colors || 'To be discussed'}</div>
                  <div><b>Accessories:</b> {searchedOrder.accessories || 'None'}</div>
                  {searchedOrder.specialNotes && (
                    <div className="sm:col-span-2 border-t pt-2" style={{ borderColor: '#F3D7FF' }}>
                      <b>Special Notes:</b> {searchedOrder.specialNotes}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Rejected / Cancelled Alert */}
            {(searchedOrder.status === 'REJECTED' || searchedOrder.status === 'CANCELLED') && (
              <div className="bg-red-50 border border-red-200 rounded-[24px] p-5 text-red-700 text-xs font-semibold space-y-1.5">
                <div className="font-bold text-sm uppercase tracking-wider">
                  Order Status: {searchedOrder.status}
                </div>
                <p>
                  {searchedOrder.status === 'REJECTED' 
                    ? `This custom order request was rejected. Reason: ${searchedOrder.rejectReason || 'No reason provided.'}`
                    : 'This order has been cancelled by the user.'
                  }
                </p>
              </div>
            )}

            {/* Visual Timeline Section */}
            {searchedOrder.status !== 'REJECTED' && searchedOrder.status !== 'CANCELLED' && (
              <div 
                className="bg-white border rounded-[32px] p-6 md:p-8 shadow-xs space-y-8"
                style={{ borderColor: '#F3D7FF' }}
              >
                <h3 className="font-display text-sm font-extrabold text-purple-text uppercase tracking-wider text-center">
                  Production &amp; Fulfillment Timeline
                </h3>

                {/* Progress Indicators */}
                <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-6 md:gap-2 px-4">
                  {/* Connect lines between steps */}
                  <div className="absolute left-[8%] right-[8%] top-1/2 h-0.5 bg-lilac/30 -translate-y-1/2 z-0 hidden md:block" />

                  {timelineMilestones.map((milestone, index) => {
                    const state = getMilestoneState(milestone.status, searchedOrder.status);
                    return (
                      <div 
                        key={milestone.status} 
                        className="flex md:flex-col items-center gap-3.5 md:gap-2 text-left md:text-center flex-1 z-10 w-full md:w-auto"
                      >
                        {/* Circle */}
                        <div 
                          className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs border-2 shadow-sm transition-all ${
                            state === 'active'
                              ? 'bg-purple-primary border-purple-primary text-white scale-110 animate-pulse'
                              : state === 'completed'
                              ? 'bg-[#E6FFEF] border-emerald-500 text-emerald-600'
                              : 'bg-white border-lilac text-purple-text/30'
                          }`}
                        >
                          {state === 'completed' ? '✓' : index + 1}
                        </div>
                        
                        {/* Content */}
                        <div className="space-y-0.5">
                          <div 
                            className={`text-xs font-bold ${
                              state === 'active' 
                                ? 'text-purple-primary font-extrabold' 
                                : state === 'completed' 
                                ? 'text-purple-text' 
                                : 'text-purple-text/40'
                            }`}
                          >
                            {milestone.label}
                          </div>
                          <div className="text-[9px] font-semibold text-purple-text/50">{milestone.desc}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

          </div>
        )}

      </div>
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={
      <div className="bg-white min-h-screen flex items-center justify-center">
        <div className="text-center font-bold text-purple-text">Loading Order Tracker...</div>
      </div>
    }>
      <TrackOrderContent />
    </Suspense>
  );
}
