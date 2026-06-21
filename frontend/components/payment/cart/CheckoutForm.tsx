'use client';

import React from 'react';
import { Send } from 'lucide-react';
import CartSummary from './CartSummary';

interface CheckoutFormProps {
  customerName: string;
  setCustomerName: (val: string) => void;
  customerEmail: string;
  setCustomerEmail: (val: string) => void;
  customerPhone: string;
  setCustomerPhone: (val: string) => void;
  shippingAddress: string;
  setShippingAddress: (val: string) => void;
  isSubmitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
  cartCount: number;
  cartTotal: number;
}

export default function CheckoutForm({
  customerName,
  setCustomerName,
  customerEmail,
  setCustomerEmail,
  customerPhone,
  setCustomerPhone,
  shippingAddress,
  setShippingAddress,
  isSubmitting,
  onSubmit,
  cartCount,
  cartTotal,
}: CheckoutFormProps) {
  return (
    <form 
      onSubmit={onSubmit}
      className="bg-white border rounded-3xl p-6 shadow-sm flex flex-col gap-4"
      style={{ borderColor: '#F3D7FF' }}
    >
      <h2 className="font-display text-lg font-bold text-purple-text border-b pb-3" style={{ borderColor: '#F3D7FF' }}>
        Checkout Details
      </h2>

      <div className="space-y-3">
        <div>
          <label className="block text-[10px] font-bold text-purple-text/60 uppercase tracking-wider mb-1">
            Full Name *
          </label>
          <input 
            type="text" 
            required
            placeholder="Jane Doe" 
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="w-full rounded-xl border border-lilac bg-white p-3 text-xs text-purple-text outline-none focus:border-purple-primary/45 transition-colors font-medium"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold text-purple-text/60 uppercase tracking-wider mb-1">
            Email Address *
          </label>
          <input 
            type="email" 
            required
            placeholder="jane@example.com" 
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
            className="w-full rounded-xl border border-lilac bg-white p-3 text-xs text-purple-text outline-none focus:border-purple-primary/45 transition-colors font-medium"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold text-purple-text/60 uppercase tracking-wider mb-1">
            WhatsApp Phone *
          </label>
          <input 
            type="tel" 
            required
            placeholder="+94 76 727 0603" 
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            className="w-full rounded-xl border border-lilac bg-white p-3 text-xs text-purple-text outline-none focus:border-purple-primary/45 transition-colors font-medium"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold text-purple-text/60 uppercase tracking-wider mb-1">
            Delivery Address *
          </label>
          <textarea 
            required
            placeholder="No. 123, Main Street, Colombo..." 
            rows={3}
            value={shippingAddress}
            onChange={(e) => setShippingAddress(e.target.value)}
            className="w-full rounded-xl border border-lilac bg-white p-3 text-xs text-purple-text outline-none focus:border-purple-primary/45 transition-colors resize-none font-medium"
          />
        </div>
      </div>

      {/* Pricing Summary Component */}
      <CartSummary cartCount={cartCount} cartTotal={cartTotal} />

      {/* Submit Action */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full flex items-center justify-center gap-2 py-3.5 rounded-full text-white font-bold text-sm transition-all shadow-md active:scale-95 hover:opacity-90 disabled:opacity-50 disabled:scale-100 cursor-pointer"
        style={{
          background: 'linear-gradient(135deg, #9B4DE0 0%, #E978A7 100%)',
          boxShadow: '0 4px 16px rgba(155,77,224,0.3)',
        }}
      >
        <Send className="h-4 w-4" />
        {isSubmitting ? 'Placing Order...' : 'Place Order & Send WhatsApp'}
      </button>
      <span className="text-[10px] text-purple-text/45 text-center leading-normal">
        * Placed orders can be tracked inside the My Orders section. Custom details will be finalized via WhatsApp chat.
      </span>
    </form>
  );
}
