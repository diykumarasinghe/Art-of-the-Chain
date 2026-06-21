'use client';

import React from 'react';
import Link from 'next/link';
import { Eye, ShoppingCart, MessageSquare, Send } from 'lucide-react';
import { Order, OrderStatus } from '../../types';
import OrderStatusBadge from '../orders/OrderStatusBadge';
import OrderStatusDropdown from './OrderStatusDropdown';

interface RecentOrdersTableProps {
  orders: Order[];
  onViewDetails: (order: Order) => void;
  onUpdateOrderDetails: (id: string, fields: Partial<Order>) => void;
  onStatusChange: (id: string, newStatus: OrderStatus) => void;
  onWhatsAppChat: (order: Order) => void;
}

export default function RecentOrdersTable({
  orders,
  onViewDetails,
  onUpdateOrderDetails,
  onStatusChange,
  onWhatsAppChat,
}: RecentOrdersTableProps) {
  // Take first 5 recent orders sorted by createdAt descending
  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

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

  const handleSendQuotePrompt = (order: Order) => {
    const amountStr = prompt(`Enter quote total amount (LKR) for custom order request "${order.dollType || 'Doll'}":`, "5000");
    if (amountStr) {
      const amt = parseFloat(amountStr);
      if (!isNaN(amt) && amt > 0) {
        onUpdateOrderDetails(order.id, { 
          totalAmount: amt, 
          itemPrice: amt, 
          deliveryCharge: 0, 
          status: 'QUOTE_SENT' 
        });
      }
    }
  };

  return (
    <div 
      className="bg-white border rounded-3xl p-6 shadow-sm overflow-hidden"
      style={{ borderColor: '#F3D7FF' }}
    >
      <div className="flex justify-between items-center mb-6">
        <h3 className="font-display text-base font-bold text-purple-text flex items-center gap-2">
          <ShoppingCart className="h-5 w-5 text-purple-primary" />
          Recent Order Activity
        </h3>
        <Link 
          href="/admin/orders"
          className="text-xs font-bold text-pink-accent hover:underline flex items-center gap-0.5"
        >
          View All Orders <Eye className="h-3 w-3" />
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b text-purple-text/50 font-bold uppercase tracking-wider bg-cream/35" style={{ borderColor: '#F3D7FF' }}>
              <th className="p-3.5 font-semibold">Order ID</th>
              <th className="p-3.5 font-semibold">Customer</th>
              <th className="p-3.5 font-semibold">Item</th>
              <th className="p-3.5 font-semibold">Date</th>
              <th className="p-3.5 font-semibold">Payment</th>
              <th className="p-3.5 font-semibold">Order Status</th>
              <th className="p-3.5 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="font-medium text-purple-text">
            {recentOrders.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-8 text-purple-text/45 font-bold uppercase">No activity yet.</td>
              </tr>
            ) : (
              recentOrders.map(order => {
                const isPaid = checkIsPaid(order);
                const isPendingVerif = checkIsPendingVerification(order);
                
                // Get display item summary
                const itemSummary = order.items && order.items.length > 0
                  ? order.items.map(it => `${it.name} x ${it.quantity}`).join(', ')
                  : order.dollType
                  ? `Custom Doll (${order.dollType})`
                  : 'Custom Crochet doll';

                return (
                  <tr key={order.id} className="border-b last:border-b-0 hover:bg-cream/10" style={{ borderColor: '#F3D7FF/30' }}>
                    <td className="p-3.5 font-bold">{order.id.toUpperCase()}</td>
                    <td className="p-3.5">
                      <div className="font-bold">{order.customerName}</div>
                      <div className="text-[9px] text-purple-text/50">{order.customerPhone}</div>
                    </td>
                    <td className="p-3.5 max-w-[150px] truncate" title={itemSummary}>
                      {itemSummary}
                    </td>
                    <td className="p-3.5">{new Date(order.createdAt).toLocaleDateString('en-GB')}</td>
                    <td className="p-3.5">
                      <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full ${
                        isPaid 
                          ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' 
                          : isPendingVerif
                          ? 'bg-blue-50 text-blue-600 border border-blue-200'
                          : 'bg-amber-50 text-amber-600 border border-amber-200'
                      }`}>
                        {isPaid ? 'PAID ✓' : isPendingVerif ? 'VERIFYING ⏳' : 'UNPAID'}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <OrderStatusBadge status={order.status} />
                      </div>
                    </td>
                    <td className="p-3.5 text-right space-x-1 whitespace-nowrap">
                      {order.status === 'PENDING_REVIEW' && (!order.totalAmount || order.totalAmount === 0) && (
                        <button
                          onClick={() => handleSendQuotePrompt(order)}
                          className="inline-flex h-8 px-2.5 items-center justify-center rounded-xl border border-pink-200 bg-pink-50 hover:bg-pink-100 text-[10px] font-bold text-pink-accent cursor-pointer transition-colors"
                          title="Quick Quote"
                        >
                          <Send className="h-3 w-3 mr-1" />
                          Quote
                        </button>
                      )}
                      
                      {/* Update Status Dropdown */}
                      <OrderStatusDropdown 
                        value={order.status} 
                        onChange={(s) => onStatusChange(order.id, s)} 
                      />

                      <button 
                        onClick={() => onWhatsAppChat(order)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-green-200 text-[#25D366] hover:bg-green-50 cursor-pointer transition-colors"
                        title="Chat WhatsApp"
                      >
                        <MessageSquare className="h-4 w-4" />
                      </button>
                      
                      <button 
                        onClick={() => onViewDetails(order)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-lilac text-purple-text hover:bg-lavender/35 cursor-pointer transition-colors"
                        title="View details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
