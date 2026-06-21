'use client';

import React from 'react';
import { Trash2, Plus, Minus } from 'lucide-react';
import { CartItem as CartItemType } from '../../../types';

interface CartItemProps {
  item: CartItemType;
  onQtyChange: (productId: string, delta: number, currentQty: number) => void;
  onRemove: (productId: string) => void;
}

export default function CartItem({ item, onQtyChange, onRemove }: CartItemProps) {
  return (
    <div 
      className="flex gap-4 p-4 rounded-3xl bg-white border shadow-sm items-center hover:shadow-md transition-shadow"
      style={{ borderColor: '#F3D7FF' }}
    >
      {/* Product Image */}
      <div className="h-24 w-24 rounded-2xl overflow-hidden border border-lilac flex-shrink-0 bg-lavender/30">
        <img 
          src={item.product.imageUrl} 
          alt={item.product.name} 
          className="h-full w-full object-cover" 
          onError={(e) => { (e.target as HTMLImageElement).src = '/logo/logo.jpeg'; }}
        />
      </div>

      {/* Item Details */}
      <div className="flex-1 flex flex-col justify-between h-24">
        <div className="flex justify-between items-start gap-2">
          <div>
            <h3 className="font-display text-sm font-bold text-purple-text line-clamp-1">
              {item.product.name}
            </h3>
            <span className="text-[10px] font-bold text-purple-primary uppercase tracking-wider block mt-0.5">
              {item.product.category.replace('-', ' ')}
            </span>
          </div>
          <span className="font-display text-sm font-extrabold text-purple-primary whitespace-nowrap">
            LKR {(item.product.price * item.quantity).toLocaleString()}
          </span>
        </div>

        {/* Custom details display */}
        <div className="text-[11px] text-purple-text/70 italic max-w-sm truncate bg-cream px-2.5 py-1 rounded-lg border border-lilac/30">
          Notes: {item.customizationNotes || 'None'}
        </div>

        {/* Quantity adjustments & delete */}
        <div className="flex items-center justify-between mt-1">
          <div className="flex items-center border border-lilac rounded-lg p-0.5 bg-white scale-90 origin-left">
            <button 
              onClick={() => onQtyChange(item.product.id, -1, item.quantity)}
              className="px-2 py-1 text-purple-text hover:bg-lavender/30 rounded cursor-pointer"
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="px-3 text-xs font-bold text-purple-text min-w-[20px] text-center">
              {item.quantity}
            </span>
            <button 
              onClick={() => onQtyChange(item.product.id, 1, item.quantity)}
              className="px-2 py-1 text-purple-text hover:bg-lavender/30 rounded cursor-pointer"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>

          <button 
            onClick={() => onRemove(item.product.id)}
            className="text-purple-text/40 hover:text-red-500 transition-colors p-1 cursor-pointer"
            title="Remove item"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
