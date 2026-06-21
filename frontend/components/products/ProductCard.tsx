'use client';

import React from 'react';
import { Heart, ShoppingBag } from 'lucide-react';
import { Product } from '../../types';

interface ProductCardProps {
  product: Product;
  isFavorite: boolean;
  onFavoriteToggle: (productId: string, e: React.MouseEvent) => void;
  onClick: () => void;
  onAddToBasket: (product: Product, e: React.MouseEvent) => void;
}

export default function ProductCard({
  product,
  isFavorite,
  onFavoriteToggle,
  onClick,
  onAddToBasket,
}: ProductCardProps) {
  return (
    <div
      onClick={onClick}
      className="flex flex-col justify-between bg-white rounded-3xl overflow-hidden border shadow-sm transition-all duration-300 hover:scale-[1.01] cursor-pointer"
      style={{
        borderColor: '#F3D7FF',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.boxShadow = '0 12px 30px rgba(155,77,224,0.12)';
        e.currentTarget.style.transform = 'translateY(-4px)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.boxShadow = '0 4px 16px rgba(155,77,224,0.02)';
        e.currentTarget.style.transform = 'translateY(0)';
      }}
    >
      {/* Image */}
      <div className="relative aspect-square w-full bg-lavender/30 overflow-hidden">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
          onError={(e) => { (e.target as HTMLImageElement).src = '/logo/logo.jpeg'; }}
        />
        {/* Heart bookmark */}
        <button
          onClick={(e) => onFavoriteToggle(product.id, e)}
          className="absolute top-3 right-3 z-10 h-8 w-8 rounded-full bg-white flex items-center justify-center shadow-sm cursor-pointer hover:scale-105 transition-transform"
        >
          <Heart 
            className="h-4 w-4" 
            style={{ 
              fill: isFavorite ? '#E978A7' : 'none', 
              color: isFavorite ? '#E978A7' : 'rgba(63,42,86,0.35)' 
            }} 
          />
        </button>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <span className="text-[10px] font-bold text-purple-primary bg-lavender/40 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
            {product.category.replace('-', ' ')}
          </span>
          <h3 className="font-display text-sm font-extrabold text-purple-text mt-2 mb-1 truncate">
            {product.name}
          </h3>
          <p className="text-xs text-purple-text/60 line-clamp-2 leading-relaxed mb-4">
            {product.description}
          </p>
        </div>

        <div className="flex items-center justify-between border-t border-purple-primary/10 pt-3 mt-auto">
          <span className="text-base font-extrabold text-purple-primary">
            LKR {product.price.toLocaleString()}
          </span>
          <button
            onClick={(e) => onAddToBasket(product, e)}
            className="flex items-center gap-1 bg-pink-light hover:bg-pink-accent hover:text-white border border-pink-accent/25 text-purple-text font-bold text-xs px-3.5 py-1.5 rounded-full transition-colors cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Add Basket
          </button>
        </div>
      </div>
    </div>
  );
}
