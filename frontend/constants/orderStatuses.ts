import { OrderStatus } from '../types';

export const ORDER_STATUSES: Record<OrderStatus, { label: string; color: string }> = {
  PENDING_REVIEW: {
    label: 'Pending Review',
    color: 'bg-amber-50 text-amber-700 border-amber-200/50',
  },
  QUOTE_SENT: {
    label: 'Quote Sent',
    color: 'bg-pink-50 text-pink-700 border-pink-200/50',
  },
  PAYMENT_PENDING: {
    label: 'Payment Pending',
    color: 'bg-amber-50 text-amber-700 border-amber-200/50',
  },
  PAYMENT_COMPLETED: {
    label: 'Payment Completed',
    color: 'bg-sky-50 text-sky-700 border-sky-200/50',
  },
  CONFIRMED: {
    label: 'Confirmed',
    color: 'bg-indigo-50 text-indigo-700 border-indigo-200/50',
  },
  PROCESSING: {
    label: 'Processing',
    color: 'bg-purple-50 text-purple-700 border-purple-200/50',
  },
  QUALITY_CHECK: {
    label: 'Quality Check',
    color: 'bg-purple-50 text-purple-700 border-purple-200/50',
  },
  READY_FOR_PICKUP: {
    label: 'Ready for Pickup',
    color: 'bg-purple-50 text-purple-700 border-purple-200/50',
  },
  DISPATCHED: {
    label: 'Dispatched',
    color: 'bg-indigo-50 text-indigo-700 border-indigo-200/50',
  },
  DELIVERED: {
    label: 'Delivered',
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200/50',
  },
  REJECTED: {
    label: 'Rejected',
    color: 'bg-red-50 text-red-700 border-red-200/50',
  },
  CANCELLED: {
    label: 'Cancelled',
    color: 'bg-rose-50 text-rose-700 border-rose-200/50',
  },
};
