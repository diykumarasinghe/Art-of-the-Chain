'use client';

import React from 'react';

interface CartSummaryProps {
  cartCount: number;
  cartTotal: number;
}

export default function CartSummary({ cartCount, cartTotal }: CartSummaryProps) {
  return (
    <div className="border-t pt-4 mt-2 space-y-2" style={{ borderColor: '#F3D7FF' }}>
      <div className="flex justify-between text-xs font-semibold text-purple-text/70">
        <span>Total Items:</span>
        <span>{cartCount}</span>
      </div>
      <div className="flex justify-between text-sm font-bold text-purple-text">
        <span>Subtotal:</span>
        <span>LKR {cartTotal.toLocaleString()}</span>
      </div>
      <div className="flex justify-between text-sm font-bold text-purple-text">
        <span>Delivery:</span>
        <span className="text-pink-accent">WhatsApp details</span>
      </div>
      <div className="flex justify-between text-lg font-extrabold text-purple-text border-t pt-3" style={{ borderColor: '#F3D7FF' }}>
        <span>Total:</span>
        <span className="text-purple-primary">LKR {cartTotal.toLocaleString()}</span>
      </div>
    </div>
  );
}
