'use client';

import React from 'react';
import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';

export default function OrdersEmptyState() {
  return (
    <div 
      className="flex flex-col items-center justify-center py-20 px-6 rounded-3xl border border-dashed bg-white shadow-sm text-center"
      style={{ borderColor: '#F3D7FF' }}
    >
      <div className="w-16 h-16 rounded-full bg-lavender flex items-center justify-center mb-4 text-purple-primary">
        <ShoppingBag className="h-6 w-6" />
      </div>
      <h3 className="font-display text-lg font-bold text-purple-text mb-2">No orders found</h3>
      <p className="text-xs text-purple-text/60 max-w-xs leading-relaxed mb-6 font-medium">
        You haven&apos;t placed any orders yet. Once you place an order, it will appear here with active status updates!
      </p>
      <Link 
        href="/shop"
        className="px-6 py-2.5 bg-purple-primary text-white rounded-full text-xs font-bold shadow-md hover:scale-105 active:scale-95 transition-all"
        style={{
          boxShadow: '0 4px 16px rgba(155,77,224,0.3)',
        }}
      >
        Start Shopping
      </Link>
    </div>
  );
}
