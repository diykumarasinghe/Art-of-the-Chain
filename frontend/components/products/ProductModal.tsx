'use client';

import React, { useState } from 'react';
import { X, Heart, Plus, Minus, ShoppingBag, Sparkles, Check } from 'lucide-react';
import { Product } from '../../types';
import { useCart } from '../../hooks/useCart';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../hooks/useAuth';

interface ProductModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function ProductModal({ product, isOpen, onClose }: ProductModalProps) {
  const { addToCart } = useCart();
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const [added, setAdded] = useState(false);

  if (!isOpen || !product) return null;

  const handleQtyChange = (val: number) => {
    if (quantity + val >= 1) {
      setQuantity(quantity + val);
    }
  };

  const handleAddToCart = () => {
    addToCart(product, quantity, notes);
    setAdded(true);
    setTimeout(() => {
      setAdded(false);
      onClose();
    }, 1500);
  };

  const handleOrderCustom = () => {
    if (!isAuthenticated) {
      router.push('/login?redirect=/custom-order');
    } else {
      router.push(`/custom-order?productType=${encodeURIComponent(product.name)}`);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-purple-dark/40 backdrop-blur-md transition-opacity" 
        onClick={onClose}
      />

      {/* Modal Card */}
      <div 
        className="relative w-full max-w-4xl bg-cream/90 border border-lilac rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row transition-all duration-300 max-h-[90vh] md:max-h-[85vh] z-10"
        style={{
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
        }}
      >
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-white/80 border border-lilac text-purple-text hover:bg-white hover:scale-105 active:scale-95 transition-all shadow-sm"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Left Side: Product Image */}
        <div className="w-full md:w-1/2 relative min-h-[300px] md:min-h-full bg-lavender/30">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img 
            src={product.imageUrl} 
            alt={product.name} 
            className="w-full h-full object-cover"
          />
          <div className="absolute top-4 left-4 bg-white/95 border border-lilac text-purple-primary text-xs font-bold px-3 py-1 rounded-full shadow-sm capitalize">
            {product.category.replace('-', ' ')}
          </div>
        </div>

        {/* Right Side: Product Details */}
        <div className="w-full md:w-1/2 p-6 md:p-8 flex flex-col justify-between overflow-y-auto">
          <div>
            <h2 className="font-display text-2xl md:text-3xl font-extrabold text-purple-text mb-2 pr-6">
              {product.name}
            </h2>
            <div className="text-2xl font-extrabold text-purple-primary mb-4">
              LKR {product.price.toLocaleString()}
            </div>
            
            <p className="text-sm text-purple-text/75 leading-relaxed mb-6 font-medium">
              {product.description}
            </p>

            {/* Feature Badges */}
            <div className="space-y-2.5 mb-6">
              {[
                'Handmade with love',
                'Premium quality yarn',
                'Customizable details'
              ].map((badge) => (
                <div key={badge} className="flex items-center gap-2 text-xs font-semibold text-purple-text/90">
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-pink-light text-pink-accent border border-pink-accent/25">
                    <Sparkles className="h-3 w-3" />
                  </div>
                  {badge}
                </div>
              ))}
            </div>
          </div>

          <div>
            {/* Custom Order Primary CTA */}
            <button 
              onClick={handleOrderCustom}
              className="w-full flex items-center justify-center gap-2 rounded-full py-4 px-6 text-sm font-bold text-white transition-all shadow-md active:scale-95 cursor-pointer hover:opacity-95 hover:scale-[1.02]"
              style={{
                background: 'linear-gradient(135deg, #9B4DE0 0%, #E978A7 100%)',
                boxShadow: '0 4px 16px rgba(155,77,224,0.3)',
              }}
            >
              <Heart className="h-4.5 w-4.5 fill-white text-white" />
              Order Custom - Customize This Item
            </button>
            <p className="mt-2 text-center text-[10px] text-purple-text/50 font-semibold">
              Fill details in our amigurumi custom form to request a personalized quote.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
