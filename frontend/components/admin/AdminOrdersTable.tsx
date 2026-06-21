'use client';

import React from 'react';
import { MessageSquare, Eye } from 'lucide-react';
import { Order, OrderStatus } from '../../types';
import OrderStatusBadge from '../orders/OrderStatusBadge';
import OrderStatusDropdown from './OrderStatusDropdown';
import { api } from '../../services/api';

interface AdminOrdersTableProps {
  orders: Order[];
  onStatusChange: (id: string, newStatus: OrderStatus) => void;
  onWhatsAppChat: (order: Order) => void;
  onViewDetails: (order: Order) => void;
  onUpdateOrderDetails?: (id: string, fields: Partial<Order>) => void;
}

export default function AdminOrdersTable({
  orders,
  onStatusChange,
  onWhatsAppChat,
  onViewDetails,
  onUpdateOrderDetails,
}: AdminOrdersTableProps) {
  return (
    <div className="bg-white border rounded-3xl shadow-sm overflow-hidden" style={{ borderColor: '#F3D7FF' }}>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b text-purple-text/50 font-bold uppercase tracking-wider bg-cream/35" style={{ borderColor: '#F3D7FF' }}>
              <th className="p-4 font-semibold">Order ID</th>
              <th className="p-4 font-semibold">Customer Details</th>
              <th className="p-4 font-semibold">Line Items</th>
              <th className="p-4 font-semibold">Total</th>
              <th className="p-4 font-semibold">Status Modifier</th>
              <th className="p-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="font-medium text-purple-text">
            {orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-6 text-purple-text/45 font-bold uppercase">No orders on record.</td>
              </tr>
            ) : (
              orders.map(order => (
                <tr key={order.id} className="border-b last:border-b-0 hover:bg-cream/10" style={{ borderColor: '#F3D7FF/30' }}>
                  <td className="p-4 font-bold">{order.id.toUpperCase()}</td>
                  <td className="p-4 text-xs">
                    <div className="font-bold text-sm">{order.customerName}</div>
                    <div className="text-[10px] text-purple-text/50">{order.customerPhone}</div>
                    <div className="text-[10px] text-purple-text/50 truncate max-w-[150px]">{order.shippingAddress}</div>
                    <div className="text-[9px] text-[#9B4DE0] font-bold mt-1.5">Placed: {new Date(order.createdAt).toLocaleDateString('en-GB')}</div>
                  </td>
                  <td className="p-4">
                    <div className="space-y-0.5">
                      {order.items.map((it, idx) => (
                        <div key={idx} className="text-[11px] font-semibold text-purple-text/75 leading-tight">
                          {it.name} &times; {it.quantity}
                        </div>
                      ))}
                    </div>
                  </td>
                   <td className="p-4 font-bold text-purple-primary">
                    {order.totalAmount === 0 ? (
                      <div className="flex flex-col gap-1">
                        <span className="text-amber-600 font-bold text-[10px]">Awaiting Quote</span>
                        <div className="flex items-center gap-1">
                          <input 
                            type="number" 
                            placeholder="LKR" 
                            className="w-16 border border-lilac rounded px-1 py-0.5 text-[10px] font-bold outline-none focus:border-purple-primary" 
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                const val = parseFloat((e.target as HTMLInputElement).value);
                                if (!isNaN(val) && val > 0) {
                                  onUpdateOrderDetails?.(order.id, { totalAmount: val, status: 'QUOTE_SENT' });
                                }
                              }
                            }}
                          />
                          <span className="text-[8px] text-purple-text/40 font-semibold leading-none">Press Enter</span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-1 items-start">
                        <span>LKR {order.totalAmount.toLocaleString()}</span>
                        <button 
                          onClick={() => {
                            const val = prompt('Enter new quote amount in LKR:', order.totalAmount.toString());
                            if (val !== null) {
                              const amt = parseFloat(val);
                              if (!isNaN(amt) && amt >= 0) {
                                onUpdateOrderDetails?.(order.id, { totalAmount: amt });
                              }
                            }
                          }}
                          className="text-[9px] text-pink-accent hover:underline font-bold text-left cursor-pointer"
                        >
                          Edit Quote
                        </button>
                      </div>
                    )}
                  </td>
                  <td className="p-4">
                    <div className="flex flex-col gap-2 items-start">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <OrderStatusBadge status={order.status} />
                        <OrderStatusDropdown 
                          value={order.status} 
                          onChange={(s) => onStatusChange(order.id, s)} 
                        />
                      </div>
                      
                      {(() => {
                        const latestHistory = order.statusHistory && order.statusHistory.length > 0
                          ? order.statusHistory[order.statusHistory.length - 1]
                          : null;
                        const latestModifiedDate = latestHistory
                          ? new Date(latestHistory.changedAt).toLocaleString('en-GB')
                          : new Date(order.updatedAt || order.createdAt).toLocaleString('en-GB');

                        const isPaid = order.paymentStatus === 'PAID' || 
                                       order.payment?.status === 'PAID' || 
                                       order.payment?.paymentStatus === 'PAID' || 
                                       ['PAYMENT_COMPLETED', 'CONFIRMED', 'PROCESSING', 'QUALITY_CHECK', 'READY_FOR_PICKUP', 'DISPATCHED', 'DELIVERED'].includes(order.status);
                        
                        return (
                          <>
                            <div className="text-[9px] text-purple-text/50 font-semibold">
                              Modified: {latestModifiedDate}
                            </div>
                            
                            {/* Payment Badge Indicators */}
                            <div className="flex flex-col gap-1 items-start border-t border-dashed border-lilac/50 pt-1.5 w-full">
                              <div className="flex gap-1.5 items-center flex-wrap">
                                <span className={`text-[8px] font-extrabold px-1.5 py-0.5 rounded ${
                                  order.paymentType === 'ONLINE' 
                                    ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' 
                                    : order.paymentType === 'BANK_TRANSFER'
                                    ? 'bg-blue-50 text-blue-600 border border-blue-200'
                                    : 'bg-gray-50 text-gray-500 border border-gray-200'
                                }`}>
                                  {order.paymentType === 'ONLINE' ? 'ONLINE' : order.paymentType === 'BANK_TRANSFER' ? 'BANK TRANSFER' : 'UNSPECIFIED'}
                                </span>
                                <span className={`text-[8px] font-extrabold px-1.5 py-0.5 rounded ${
                                  isPaid 
                                    ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' 
                                    : 'bg-amber-50 text-amber-600 border border-amber-200'
                                }`}>
                                  {isPaid ? 'PAID ✓' : 'UNPAID'}
                                </span>
                              </div>
                              
                              {order.paymentType === 'BANK_TRANSFER' && (
                                <div className="flex flex-col gap-1 items-start mt-1">
                                  {order.paymentSlipUrl ? (
                                    <a 
                                      href={order.paymentSlipUrl.startsWith('http') ? order.paymentSlipUrl : `http://localhost:5000/uploads/${order.paymentSlipUrl}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-[8px] text-pink-accent underline font-extrabold cursor-pointer"
                                    >
                                      View Slip ⬇
                                    </a>
                                  ) : (
                                    <span className="text-[8px] text-rose-500 font-bold">No slip uploaded</span>
                                  )}
                                  {order.paymentSlipUrl && !isPaid && (
                                    <div className="flex gap-1 mt-1">
                                      <button 
                                        onClick={() => {
                                          if (confirm('Confirm payment as completed?')) {
                                            onStatusChange(order.id, 'PAYMENT_COMPLETED');
                                          }
                                        }}
                                        className="px-2 py-0.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[8px] font-bold cursor-pointer transition-colors shadow-2xs"
                                      >
                                        Confirm
                                      </button>
                                      <button 
                                        onClick={() => {
                                          const reason = prompt('Enter rejection reason:');
                                          if (reason) {
                                            onUpdateOrderDetails?.(order.id, { status: 'REJECTED', rejectReason: reason });
                                          }
                                        }}
                                        className="px-2 py-0.5 bg-rose-500 hover:bg-rose-600 text-white rounded text-[8px] font-bold cursor-pointer transition-colors shadow-2xs"
                                      >
                                        Reject
                                      </button>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                            
                            {/* Download Receipt button for Admin */}
                            {isPaid && (
                              <button
                                onClick={async () => {
                                  try {
                                    await api.downloadPaymentConfirmation(order.id);
                                  } catch (err: any) {
                                    alert(err.message || 'Failed to download receipt');
                                  }
                                }}
                                className="mt-0.5 px-2 py-0.5 bg-[#9B4DE0] hover:bg-[#833bc4] text-white rounded text-[8px] font-bold cursor-pointer transition-colors shadow-2xs block"
                              >
                                Receipt ⬇
                              </button>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  </td>
                  <td className="p-4 text-right space-x-1 whitespace-nowrap">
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
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
