'use client';

import React from 'react';
import { Calendar, Eye, MessageSquare } from 'lucide-react';
import { Order } from '../../types';
import OrderStatusBadge from './OrderStatusBadge';

interface OrderCardProps {
  order: Order;
  onViewDetails: (order: Order) => void;
  onContactWhatsApp: (order: Order) => void;
}

export default function OrderCard({ order, onViewDetails, onContactWhatsApp }: OrderCardProps) {
  const firstItem = order.items[0];
  const totalItems = order.items.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div 
      className="bg-white border rounded-3xl p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col md:flex-row justify-between items-start md:items-center gap-4 animate-fadeIn"
      style={{ borderColor: '#F3D7FF' }}
    >
      {/* Order Preview Info */}
      <div className="flex gap-4 items-center">
        <div className="h-16 w-16 rounded-2xl overflow-hidden border border-lilac flex-shrink-0 bg-lavender/30">
          <img 
            src={firstItem?.imageUrl || '/logo/logo.jpeg'} 
            alt="Preview" 
            className="h-full w-full object-cover"
            onError={(e) => { (e.target as HTMLImageElement).src = '/logo/logo.jpeg'; }}
          />
        </div>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-display text-sm font-extrabold text-purple-text">
              {order.id.toUpperCase()}
            </span>
            <OrderStatusBadge status={order.status} />
          </div>
          <div className="text-xs text-purple-text/60 font-semibold mt-1">
            {firstItem?.name} {totalItems > 1 ? `+ ${totalItems - 1} more item(s)` : ''}
          </div>
          <div className="flex items-center gap-4 text-[10px] text-purple-text/45 font-bold mt-1.5 uppercase tracking-wide">
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" /> {new Date(order.createdAt).toLocaleDateString()}
            </span>
            <span>LKR {order.totalAmount.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 self-stretch md:self-auto border-t md:border-t-0 pt-3 md:pt-0 justify-end">
        <button 
          onClick={() => onContactWhatsApp(order)}
          className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2 rounded-full border text-xs font-bold transition-all text-[#25D366] bg-[#25D366]/5 border-[#25D366]/20 cursor-pointer hover:bg-[#25D366]/10"
          title="Contact on WhatsApp"
        >
          <MessageSquare className="h-3.5 w-3.5" />
          Contact
        </button>
        <button 
          onClick={() => onViewDetails(order)}
          className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2 rounded-full text-white text-xs font-bold transition-all cursor-pointer hover:opacity-90"
          style={{ background: '#9B4DE0' }}
        >
          <Eye className="h-3.5 w-3.5" />
          Details
        </button>
      </div>
    </div>
  );
}
