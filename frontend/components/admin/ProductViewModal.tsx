'use client';

import React from 'react';
import { X, Sparkles, AlertCircle, ShoppingCart } from 'lucide-react';
import { Product } from '../../types';

interface ProductViewModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function ProductViewModal({ product, isOpen, onClose }: ProductViewModalProps) {
  if (!isOpen || !product) return null;

  const formatCategory = (category: string) => {
    return category
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const getStatusLabel = (status: Product['status']) => {
    switch (status) {
      case 'ACTIVE': return 'Active (Available)';
      case 'OUT_OF_STOCK': return 'Out of Stock';
      case 'HIDDEN': return 'Hidden (Storefront Invisible)';
      case 'CUSTOM_ONLY': return 'Custom Only (Quote Required)';
      default: return 'Active';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-purple-dark/40 backdrop-blur-sm" onClick={onClose} />

      {/* Card Box */}
      <div 
        className="relative w-full max-w-2xl bg-cream border border-lilac rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col z-10"
      >
        {/* Header */}
        <div className="px-6 py-4 bg-white border-b flex justify-between items-center" style={{ borderColor: '#F3D7FF' }}>
          <h3 className="font-display text-lg font-bold text-purple-text flex items-center gap-1.5">
            <Sparkles className="h-5 w-5 text-purple-primary" />
            Product Specifications Details
          </h3>
          <button 
            onClick={onClose}
            className="h-8 w-8 rounded-full border border-lilac flex items-center justify-center text-purple-text hover:bg-lavender/30 cursor-pointer transition-colors"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1 text-xs font-semibold text-purple-text">
          <div className="flex flex-col sm:flex-row gap-6">
            
            {/* Image Preview container */}
            <div className="w-full sm:w-56 flex-shrink-0">
              <div className="aspect-square rounded-2xl overflow-hidden border border-lilac/60 bg-white relative shadow-xs">
                <img 
                  src={product.imageUrl || '/logo/logo.jpeg'} 
                  alt={product.name}
                  className="w-full h-full object-cover"
                  onError={(e) => { (e.target as HTMLImageElement).src = '/logo/logo.jpeg'; }}
                />
              </div>
              <div className="text-[10px] text-center text-purple-text/45 mt-2 break-all max-w-[220px] mx-auto">
                Asset: {product.imageUrl}
              </div>
            </div>

            {/* Spec Fields */}
            <div className="flex-1 space-y-4">
              <div>
                <h4 className="text-base font-extrabold text-purple-text leading-tight">{product.name}</h4>
                <div className="text-[10px] text-purple-text/45 mt-0.5">Product ID: {product.id}</div>
              </div>

              {/* Status and Badge Pill list */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {product.status === 'ACTIVE' && (
                  <span className="px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-emerald-50 text-emerald-600 border border-emerald-200">
                    Active
                  </span>
                )}
                {product.status === 'OUT_OF_STOCK' && (
                  <span className="px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-amber-50 text-amber-600 border border-amber-200">
                    Out of Stock
                  </span>
                )}
                {product.status === 'HIDDEN' && (
                  <span className="px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-gray-50 text-gray-500 border border-gray-200">
                    Hidden
                  </span>
                )}
                {product.status === 'CUSTOM_ONLY' && (
                  <span className="px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-purple-50 text-purple-600 border border-purple-200">
                    Custom Only
                  </span>
                )}

                {product.isBestSeller && (
                  <span className="px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-pink-light/35 text-pink-accent border border-pink-accent/20">
                    Best Seller
                  </span>
                )}
                {product.isNewArrival && (
                  <span className="px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-blue-50 text-blue-600 border border-blue-200">
                    New Arrival
                  </span>
                )}
              </div>

              {/* Specs Grid */}
              <div className="grid grid-cols-2 gap-4 border-t border-b border-lilac/30 py-3 mt-2">
                <div>
                  <span className="text-[10px] text-purple-text/45 uppercase font-bold tracking-wide">Category</span>
                  <div className="text-xs font-extrabold text-purple-text mt-0.5">{formatCategory(product.category)}</div>
                </div>
                <div>
                  <span className="text-[10px] text-purple-text/45 uppercase font-bold tracking-wide">Price (LKR)</span>
                  <div className="text-xs font-extrabold text-purple-primary mt-0.5">LKR {product.price.toLocaleString()}</div>
                </div>
                <div>
                  <span className="text-[10px] text-purple-text/45 uppercase font-bold tracking-wide">Stock Availability</span>
                  <div className="text-xs font-extrabold text-purple-text mt-0.5">
                    {product.status === 'CUSTOM_ONLY' ? 'Quote Required' : `${product.stock} items in stock`}
                  </div>
                </div>
                <div>
                  <span className="text-[10px] text-purple-text/45 uppercase font-bold tracking-wide">Status State</span>
                  <div className="text-xs font-extrabold text-purple-text mt-0.5">{getStatusLabel(product.status)}</div>
                </div>
              </div>

              {/* Description */}
              <div>
                <span className="text-[10px] text-purple-text/45 uppercase font-bold tracking-wide">Description</span>
                <p className="text-xs text-purple-text/75 font-medium leading-relaxed mt-1 text-justify max-h-32 overflow-y-auto pr-1">
                  {product.description}
                </p>
              </div>
            </div>

          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-white border-t flex justify-end" style={{ borderColor: '#F3D7FF' }}>
          <button 
            onClick={onClose}
            className="px-6 py-2 bg-purple-primary hover:opacity-90 text-white rounded-full text-xs font-bold shadow-sm transition-all cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
