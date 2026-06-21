'use client';

import React from 'react';
import { OrderStatus } from '../../types';

interface OrderStatusBadgeProps {
  status: OrderStatus;
}

export default function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  const getStatusStyle = (s: OrderStatus) => {
    switch (s) {
      case 'PENDING_REVIEW':
        return { bg: '#F5EAF8', text: '#9B4DE0', label: 'Pending Review' };
      case 'QUOTE_SENT':
        return { bg: '#FFF2CC', text: '#B7791F', label: 'Quote Sent' };
      case 'PAYMENT_PENDING':
        return { bg: '#FFF2CC', text: '#B7791F', label: 'Payment Pending' };
      case 'PAYMENT_COMPLETED':
        return { bg: '#E6FFEF', text: '#1F8A5B', label: 'Payment Completed' };
      case 'PROCESSING':
        return { bg: '#EFE3FF', text: '#7C3AED', label: 'Processing' };
      case 'QUALITY_CHECK':
        return { bg: '#EFE3FF', text: '#7C3AED', label: 'Quality Check' };
      case 'READY_FOR_PICKUP':
        return { bg: '#EFE3FF', text: '#7C3AED', label: 'Ready for Pickup' };
      case 'DISPATCHED':
        return { bg: '#EFE3FF', text: '#7C3AED', label: 'Dispatched' };
      case 'DELIVERED':
        return { bg: '#E6FFEF', text: '#1F8A5B', label: 'Delivered' };
      case 'REJECTED':
        return { bg: '#FDE2E2', text: '#D14343', label: 'Rejected' };
      case 'CANCELLED':
        return { bg: '#F3F4F6', text: '#4B5563', label: 'Cancelled' };
      default:
        return { bg: '#F3F4F6', text: '#4B5563', label: s };
    }
  };

  const style = getStatusStyle(status);

  return (
    <span 
      className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider inline-block text-center whitespace-nowrap"
      style={{ backgroundColor: style.bg, color: style.text }}
    >
      {style.label}
    </span>
  );
}
