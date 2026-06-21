'use client';

import React from 'react';
import { ShoppingBag } from 'lucide-react';

interface EmptyStateProps {
  onClearFilters: () => void;
}

export default function EmptyState({ onClearFilters }: EmptyStateProps) {
  return (
    <div 
      className="flex flex-col items-center justify-center py-20 px-4 rounded-3xl border border-dashed bg-white shadow-sm max-w-lg mx-auto text-center"
      style={{ borderColor: '#F3D7FF' }}
    >
      <div className="w-16 h-16 rounded-full bg-lavender flex items-center justify-center mb-4 text-purple-primary">
        <ShoppingBag className="h-7 w-7" />
      </div>
      <h3 className="font-display text-lg font-bold text-purple-text mb-2">
        No matching items found
      </h3>
      <p className="text-xs text-purple-text/60 max-w-xs leading-relaxed">
        We couldn&apos;t find any products matching your search criteria. Check your spelling or try selecting a different category.
      </p>
      <button 
        onClick={onClearFilters}
        className="mt-6 px-6 py-2.5 bg-pink-light border border-pink-accent/25 text-purple-text rounded-full text-xs font-bold shadow-sm hover:scale-105 active:scale-95 transition-all cursor-pointer"
      >
        Clear all filters
      </button>
    </div>
  );
}
