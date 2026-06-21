'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Heart, Sparkles, Image as ImageIcon } from 'lucide-react';

const GALLERY_IMAGES = Array.from({ length: 16 }, (_, i) => ({
  id: i + 1,
  src: `/gallery/gallery-${i + 1}.jpeg`,
  title: `Handcrafted Creation #${i + 1}`,
  category: i % 3 === 0 ? 'Graduation Doll' : i % 3 === 1 ? 'Custom Mini' : 'Crochet Bouquet',
}));

export default function GalleryPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  const handleCustomOrderClick = (e: React.MouseEvent) => {
    if (!isAuthenticated) {
      e.preventDefault();
      router.push('/login?redirect=/custom-order');
    }
  };

  return (
    <div className="bg-white min-h-screen py-10 px-6">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-1.5 bg-pink-light border border-pink-accent/25 px-4 py-1.5 rounded-full text-xs font-bold text-pink-accent">
            <Sparkles className="h-3.5 w-3.5 fill-pink-accent" />
            Previous Creations Catalog
          </div>
          <h1 className="font-display text-3xl md:text-4xl lg:text-5xl font-extrabold text-purple-text leading-tight">
            Our Handmade Creations Gallery
          </h1>
          <p className="text-xs md:text-sm font-semibold text-purple-text/60 leading-relaxed max-w-md mx-auto">
            Browse our archive of graduation dolls, custom mini-me pocket couples, and everlasting crochet flower pots crafted with love in Sri Lanka.
          </p>
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
          {GALLERY_IMAGES.map((img) => (
            <div 
              key={img.id}
              className="bg-white border rounded-3xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group"
              style={{ borderColor: '#F3D7FF' }}
            >
              {/* Image Frame */}
              <div className="aspect-square w-full overflow-hidden bg-lavender/25 relative border-b border-lilac/30">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={img.src} 
                  alt={img.title} 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  onError={(e) => { (e.target as HTMLImageElement).src = '/logo/logo.jpeg'; }}
                />
                
                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-purple-dark/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <Link
                    href={`/custom-order?productType=${encodeURIComponent(img.category)}`}
                    onClick={handleCustomOrderClick}
                    className="bg-white text-purple-text text-[10px] font-bold px-3 py-1.5 rounded-full shadow-md flex items-center gap-1 hover:scale-105 active:scale-95 transition-all"
                  >
                    <Heart className="h-3 w-3 fill-pink-accent text-pink-accent" />
                    Request Similar
                  </Link>
                </div>
              </div>
              
              {/* Content description */}
              <div className="p-4 bg-cream/15">
                <span className="text-[9px] font-extrabold text-pink-accent uppercase tracking-wider block mb-0.5">
                  {img.category}
                </span>
                <h3 className="font-display text-xs font-bold text-purple-text leading-tight truncate">
                  {img.title}
                </h3>
              </div>
            </div>
          ))}
        </div>

        {/* Call to Action Banner */}
        <div 
          className="rounded-[32px] p-8 md:p-12 text-center relative overflow-hidden border border-lilac bg-gradient-to-r from-[#F5EAF8] via-[#EFE3FF] to-[#FFFFFF] shadow-sm max-w-4xl mx-auto"
        >
          {/* Background Blob decoration */}
          <div style={{ position: 'absolute', top: '-60px', left: '-60px', width: '240px', height: '240px', background: 'radial-gradient(circle, rgba(253,234,243,0.5) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />
          
          <div className="max-w-xl mx-auto space-y-4 relative z-10">
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-purple-text">
              Have a Specific Design in Mind?
            </h2>
            <p className="text-xs text-purple-text/75 font-semibold leading-relaxed">
              We specialize in custom creations! Send us screenshots, uniforms, sash pattern files, or hairstyles, and we will stitch your vision round by round.
            </p>
            <div className="pt-2 flex justify-center gap-4">
              <Link
                href="/custom-order"
                onClick={handleCustomOrderClick}
                className="inline-flex items-center gap-2 bg-purple-primary text-white font-bold text-xs px-6 py-3 rounded-full hover:opacity-90 hover:scale-105 active:scale-95 transition-all shadow-md cursor-pointer"
                style={{
                  background: 'linear-gradient(135deg, #9B4DE0 0%, #E978A7 100%)',
                  boxShadow: '0 4px 16px rgba(155,77,224,0.3)',
                }}
              >
                <Heart className="h-3.5 w-3.5 fill-white text-white" />
                Order Custom Now
              </Link>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
