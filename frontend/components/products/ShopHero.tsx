'use client';

import React from 'react';

export default function ShopHero() {
  return (
    <section 
      className="relative py-12 md:py-20 px-6 border-b overflow-hidden" 
      style={{
        background: 'linear-gradient(135deg, #FFFFFF 0%, #F5EAF8 40%, #EFE3FF 100%)',
        borderColor: '#EADAF5',
      }}
    >
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-10">
        {/* Left Hero Text */}
        <div className="w-full md:w-3/5 text-left z-10">
          <h1 className="font-display text-4xl md:text-5xl font-extrabold text-purple-text leading-tight mb-4">
            Shop Handmade <br />
            <span style={{ fontFamily: "'Dancing Script', cursive", color: '#E978A7' }} className="text-5xl md:text-6xl font-bold">Crochet Gifts</span>
          </h1>
          <p className="font-medium text-sm md:text-base text-purple-text/75 leading-relaxed max-w-lg">
            Browse custom dolls, key tags, crochet flowers, gift sets and handmade decor. Every knot is crafted with premium soft yarn and love.
          </p>
        </div>

        {/* Right Hero Decorative Images collage */}
        <div className="w-full md:w-2/5 flex gap-4 items-center justify-center relative">
          <div className="flex flex-col gap-4">
            <div className="h-32 w-28 rounded-2xl overflow-hidden border-2 border-white shadow-md rotate-[-6deg] bg-lavender">
              <img src="/products/GraduGirl-bouquet.jpeg" alt="Decorative 1" className="h-full w-full object-cover" />
            </div>
            <div className="h-32 w-28 rounded-2xl overflow-hidden border-2 border-white shadow-md rotate-[4deg] bg-pink-light">
              <img src="/products/mixed-flower-pot.jpeg" alt="Decorative 2" className="h-full w-full object-cover" />
            </div>
          </div>
          <div className="h-44 w-36 rounded-2xl overflow-hidden border-3 border-white shadow-lg rotate-[2deg] bg-white">
            <img src="/products/graduation-girl-pair.jpeg" alt="Decorative 3" className="h-full w-full object-cover" />
          </div>
        </div>
      </div>

      {/* Decorative background blobs */}
      <div style={{ position: 'absolute', top: '-60px', right: '-60px', width: '250px', height: '250px', background: 'radial-gradient(circle, rgba(239,227,255,0.4) 0%, transparent 75%)', borderRadius: '50%', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '-40px', left: '10%', width: '200px', height: '200px', background: 'radial-gradient(circle, rgba(253,234,243,0.45) 0%, transparent 75%)', borderRadius: '50%', pointerEvents: 'none' }} />
    </section>
  );
}
