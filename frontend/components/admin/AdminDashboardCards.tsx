'use client';

import React from 'react';
import { DollarSign, ShoppingCart, Layers, Users, Clock, AlertCircle, FileText, CheckCircle } from 'lucide-react';
import { Order, Product } from '../../types';

interface AdminDashboardCardsProps {
  orders: Order[];
  products: Product[];
}

export default function AdminDashboardCards({ orders, products }: AdminDashboardCardsProps) {
  // Helper: check if order is paid
  const checkIsPaid = (order: Order) => {
    const pStatus = order.paymentStatus || order.payment?.status || order.payment?.paymentStatus;
    return pStatus === 'PAID' || ['PAYMENT_COMPLETED', 'CONFIRMED', 'PROCESSING', 'QUALITY_CHECK', 'READY_FOR_PICKUP', 'DISPATCHED', 'DELIVERED'].includes(order.status);
  };

  // 1. New Orders: created within the last 24 hours
  const now = new Date();
  const newOrders = orders.filter(o => {
    const createdDate = new Date(o.createdAt);
    const diffInMs = now.getTime() - createdDate.getTime();
    const diffInHours = diffInMs / (1000 * 60 * 60);
    return diffInHours <= 24;
  }).length;

  // 2. Pending Reviews: status is PENDING_REVIEW
  const pendingReviews = orders.filter(o => o.status === 'PENDING_REVIEW').length;

  // 3. Awaiting Quotes: status is PENDING_REVIEW and totalAmount is missing or 0
  const awaitingQuotes = orders.filter(o => 
    o.status === 'PENDING_REVIEW' && (!o.totalAmount || o.totalAmount === 0)
  ).length;

  // 4. Awaiting Payments: totalAmount > 0, unpaid, and paymentStatus is UNPAID/PENDING/PENDING_VERIFICATION (or status is QUOTE_SENT/PAYMENT_PENDING)
  const awaitingPayments = orders.filter(o => {
    const isPaid = checkIsPaid(o);
    const hasQuote = (o.totalAmount || 0) > 0;
    const pStatus = o.paymentStatus || o.payment?.status || o.payment?.paymentStatus || 'PENDING';
    const isPaymentPending = ['UNPAID', 'PENDING', 'PENDING_VERIFICATION'].includes(pStatus) || ['QUOTE_SENT', 'PAYMENT_PENDING'].includes(o.status);
    return hasQuote && !isPaid && isPaymentPending;
  }).length;

  // 5. In Production: status is CONFIRMED, PAYMENT_COMPLETED, PROCESSING, QUALITY_CHECK, or READY_FOR_PICKUP
  const ordersInProduction = orders.filter(o => 
    ['CONFIRMED', 'PAYMENT_COMPLETED', 'PROCESSING', 'QUALITY_CHECK', 'READY_FOR_PICKUP'].includes(o.status)
  ).length;

  // 6. Dispatched Orders: status is DISPATCHED
  const dispatchedOrders = orders.filter(o => o.status === 'DISPATCHED').length;

  // 7. Monthly Revenue: sum of paid orders in the current month
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const monthlyRevenue = orders
    .filter(o => {
      if (!checkIsPaid(o)) return false;
      const orderDate = new Date(o.createdAt);
      return orderDate.getMonth() === currentMonth && orderDate.getFullYear() === currentYear;
    })
    .reduce((sum, o) => sum + (o.totalAmount || o.quoteAmount || 0), 0);

  // 8. Total Customers: unique customer email count
  const totalCustomers = new Set(orders.map(o => o.customerEmail.toLowerCase().trim())).size;

  const stats = [
    { 
      label: 'New Orders', 
      value: newOrders, 
      icon: Clock, 
      color: '#9B4DE0', 
      bg: '#EFE3FF' 
    },
    { 
      label: 'Pending Reviews', 
      value: pendingReviews, 
      icon: Layers, 
      color: '#B45309', 
      bg: '#FFF2CC' 
    },
    { 
      label: 'Awaiting Quotes', 
      value: awaitingQuotes, 
      icon: FileText, 
      color: '#E978A7', 
      bg: '#FDEAF3' 
    },
    { 
      label: 'Awaiting Payments', 
      value: awaitingPayments, 
      icon: DollarSign, 
      color: '#D14343', 
      bg: '#FDE2E2' 
    },
    { 
      label: 'In Production', 
      value: ordersInProduction, 
      icon: Users, 
      color: '#059669', 
      bg: '#D1FAE5' 
    },
    { 
      label: 'Dispatched Orders', 
      value: dispatchedOrders, 
      icon: ShoppingCart, 
      color: '#3B82F6', 
      bg: '#DBEAFE' 
    },
    { 
      label: 'Monthly Revenue', 
      value: `LKR ${monthlyRevenue.toLocaleString()}`, 
      icon: CheckCircle, 
      color: '#10B981', 
      bg: '#E6F9F3' 
    },
    { 
      label: 'Total Customers', 
      value: totalCustomers, 
      icon: Users, 
      color: '#7C3AED', 
      bg: '#EDE9FE' 
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-fadeIn">
      {stats.map((stat, idx) => {
        const Icon = stat.icon;
        return (
          <div 
            key={idx}
            className="bg-white border rounded-3xl p-6 shadow-sm flex items-center gap-4 hover:shadow-md transition-all hover:scale-[1.01]"
            style={{ borderColor: '#F3D7FF' }}
          >
            <div 
              className="w-12 h-12 rounded-2xl flex items-center justify-center border flex-shrink-0"
              style={{ backgroundColor: stat.bg, borderColor: '#F3D7FF', color: stat.color }}
            >
              <Icon className="h-6 w-6" />
            </div>
            <div>
              <div className="text-[10px] font-bold text-purple-text/50 uppercase tracking-wider">
                {stat.label}
              </div>
              <div className="text-xl font-extrabold text-purple-text mt-1">
                {stat.value}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

