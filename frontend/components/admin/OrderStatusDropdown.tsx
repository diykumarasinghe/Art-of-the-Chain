'use client';

import React from 'react';
import { OrderStatus } from '../../types';

interface OrderStatusDropdownProps {
  value: OrderStatus;
  onChange: (newStatus: OrderStatus) => void;
}

export default function OrderStatusDropdown({ value, onChange }: OrderStatusDropdownProps) {
  const getDropdownColor = (s: OrderStatus) => {
    switch (s) {
      case 'PENDING_REVIEW':
        return 'border-purple-300 text-purple-700 bg-purple-50';
      case 'QUOTE_SENT':
        return 'border-amber-300 text-amber-700 bg-amber-50';
      case 'PAYMENT_PENDING':
        return 'border-amber-300 text-amber-700 bg-amber-50';
      case 'PAYMENT_COMPLETED':
        return 'border-emerald-300 text-emerald-700 bg-emerald-50';
      case 'PROCESSING':
        return 'border-purple-300 text-purple-700 bg-purple-50';
      case 'QUALITY_CHECK':
        return 'border-purple-300 text-purple-700 bg-purple-50';
      case 'READY_FOR_PICKUP':
        return 'border-purple-300 text-purple-700 bg-purple-50';
      case 'DISPATCHED':
        return 'border-purple-300 text-purple-700 bg-purple-50';
      case 'DELIVERED':
        return 'border-emerald-300 text-emerald-700 bg-emerald-50';
      case 'REJECTED':
        return 'border-rose-300 text-rose-700 bg-rose-50';
      case 'CANCELLED':
        return 'border-red-300 text-red-700 bg-red-50';
      default:
        return 'border-lilac text-purple-text bg-white';
    }
  };

  return (
    <select 
      value={value}
      onChange={(e) => onChange(e.target.value as OrderStatus)}
      className={`rounded-xl border p-2 text-[10px] font-extrabold outline-none cursor-pointer uppercase transition-colors ${getDropdownColor(value)}`}
    >
      <option value="PENDING_REVIEW">Pending Review</option>
      <option value="QUOTE_SENT">Quote Sent</option>
      <option value="PAYMENT_PENDING">Payment Pending</option>
      <option value="PAYMENT_COMPLETED">Payment Completed</option>
      <option value="PROCESSING">Processing</option>
      <option value="QUALITY_CHECK">Quality Check</option>
      <option value="READY_FOR_PICKUP">Ready for Pickup</option>
      <option value="DISPATCHED">Dispatched</option>
      <option value="DELIVERED">Delivered</option>
      <option value="REJECTED">Rejected</option>
      <option value="CANCELLED">Cancelled</option>
    </select>
  );
}
