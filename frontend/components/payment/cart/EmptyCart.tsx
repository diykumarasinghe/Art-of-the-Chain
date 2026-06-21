'use client';

import React from 'react';
import Link from 'next/link';
import { ShoppingBag, MessageSquare, Mail, Sparkles, Heart, ShieldCheck, Gift } from 'lucide-react';
import { getWhatsAppLink } from '@/utils/whatsapp';

export default function EmptyCart() {
  const handleSupportWhatsApp = () => {
    const text = "Hi support, I am checking on my shopping basket details.";
    window.open(getWhatsAppLink(text), '_blank');
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto">
      {/* Premium Empty Basket Card */}
      <div 
        className="bg-white border rounded-3xl overflow-hidden shadow-sm flex flex-col md:flex-row items-stretch"
        style={{ borderColor: '#F3D7FF' }}
      >
        {/* Left Side: Crochet Image Showcase */}
        <div className="md:w-1/2 relative bg-lavender/20 min-h-[300px] md:min-h-[400px]">
          <img 
            src="/products/crochet-keychains.jpeg" 
            alt="Handmade crochet crafts collection" 
            className="w-full h-full object-cover"
            onError={(e) => { (e.target as HTMLImageElement).src = '/logo/logo.jpeg'; }}
          />
          {/* Overlay gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-purple-dark/30 to-transparent"></div>
          {/* Pastel badge on top of image */}
          <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-xs px-3 py-1.5 rounded-full border border-lilac text-[10px] font-extrabold text-purple-text flex items-center gap-1 shadow-2xs">
            <Sparkles className="h-3 w-3 text-pink-accent" /> Custom Crochet Art
          </div>
        </div>

        {/* Right Side: Message & Shop trigger */}
        <div className="md:w-1/2 p-6 sm:p-8 md:p-10 flex flex-col justify-center space-y-6">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#FDEAF3] flex items-center justify-center text-pink-accent border border-pink-accent/10 shadow-2xs">
              <ShoppingBag className="h-6 w-6" />
            </div>
            <h2 className="font-display text-2xl md:text-3xl font-extrabold text-purple-text leading-tight">
              Your basket is empty
            </h2>
            <p className="text-xs sm:text-sm text-purple-text/75 font-semibold leading-relaxed">
              You haven’t added any cute crochet dolls, everlasting flower pots, or customized gift sets yet. Let’s find something special!
            </p>
          </div>

          <div>
            <Link 
              href="/shop"
              className="inline-flex items-center gap-2 px-8 py-3 bg-[#E978A7] hover:bg-[#d86292] text-white text-xs font-bold rounded-full shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              Browse Shop Catalog
            </Link>
          </div>

          <div className="border-t pt-4 border-lilac/30">
            <p 
              className="text-xs font-bold text-pink-accent italic flex items-center gap-1"
              style={{ fontFamily: "'Dancing Script', cursive, sans-serif" }}
            >
              <Heart className="h-3 w-3 fill-pink-accent text-pink-accent inline-block" /> Handmade with love, just for you
            </p>
          </div>
        </div>
      </div>

      {/* Need Help Card */}
      <div 
        className="bg-white border rounded-3xl p-6 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative overflow-hidden"
        style={{ borderColor: '#F3D7FF' }}
      >
        {/* Decorative background yarn circle */}
        <div className="absolute left-[-20px] bottom-[-20px] opacity-5 w-24 h-24 pointer-events-none">
          <img src="/products/Family-dolls.jpeg" alt="Yarn ball" className="w-full h-full object-cover rounded-full" />
        </div>

        <div className="space-y-1 text-xs relative z-10">
          <h3 className="font-display text-sm font-extrabold text-purple-text flex items-center gap-1.5">
            Need Help with Your Selection?
          </h3>
          <p className="text-purple-text/60 font-semibold max-w-md">
            Do you want a customized crochet order or a specific color theme? Chat with us and we&apos;ll craft it for you.
          </p>
        </div>

        <div className="flex gap-2 w-full sm:w-auto flex-wrap relative z-10">
          <button 
            onClick={handleSupportWhatsApp}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full border text-xs font-bold transition-all text-[#25D366] bg-[#25D366]/5 border-[#25D366]/20 cursor-pointer hover:bg-[#25D366]/10 shadow-2xs"
          >
            <MessageSquare className="h-3.5 w-3.5" /> Chat on WhatsApp
          </button>
          <button 
            onClick={handleSupportWhatsApp}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-purple-primary hover:bg-purple-primary/95 text-white text-xs font-bold transition-all cursor-pointer shadow-2xs"
          >
            <Mail className="h-3.5 w-3.5" /> Contact Support
          </button>
        </div>
      </div>

      {/* Features Strip */}
      <div 
        className="bg-white border rounded-3xl p-5 shadow-xs"
        style={{ borderColor: '#F3D7FF/60' }}
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center divide-y md:divide-y-0 md:divide-x divide-lilac/30">
          <div className="flex flex-col items-center gap-1.5 p-2 md:p-0">
            <span className="w-8 h-8 rounded-full bg-pink-light/60 flex items-center justify-center text-pink-accent font-bold">✨</span>
            <h5 className="text-xs font-bold text-purple-text">100% Handmade</h5>
            <p className="text-[10px] text-purple-text/60 font-semibold">Every stitch is crafted by hand</p>
          </div>
          
          <div className="flex flex-col items-center gap-1.5 p-2 md:p-0 pt-3 md:pt-0">
            <div className="w-8 h-8 rounded-full bg-pink-light/60 flex items-center justify-center text-pink-accent">
              <Gift className="w-4 h-4" />
            </div>
            <h5 className="text-xs font-bold text-purple-text">Perfect Gifts</h5>
            <p className="text-[10px] text-purple-text/60 font-semibold">Beautifully packaged for surprises</p>
          </div>

          <div className="flex flex-col items-center gap-1.5 p-2 md:p-0 pt-3 md:pt-0">
            <div className="w-8 h-8 rounded-full bg-[#EFE3FF]/60 flex items-center justify-center text-purple-primary">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <h5 className="text-xs font-bold text-purple-text">Safe &amp; Secure</h5>
            <p className="text-[10px] text-purple-text/60 font-semibold">Protected order status verification</p>
          </div>

          <div className="flex flex-col items-center gap-1.5 p-2 md:p-0 pt-3 md:pt-0">
            <div className="w-8 h-8 rounded-full bg-[#EFE3FF]/60 flex items-center justify-center text-purple-primary">
              <Heart className="w-4 h-4 fill-purple-primary" />
            </div>
            <h5 className="text-xs font-bold text-purple-text">Made with Love</h5>
            <p className="text-[10px] text-purple-text/60 font-semibold">Soft, premium allergen-free yarns</p>
          </div>
        </div>
      </div>
    </div>
  );
}
