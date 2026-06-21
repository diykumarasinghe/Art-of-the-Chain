'use client';

import React from 'react';
import { Star, Quote } from 'lucide-react';

export default function CustomerReviews() {
  const reviews = [
    {
      name: 'Sarah Perera',
      role: 'Graduation convocation gift',
      comment: 'The graduation doll was absolutely beautiful! Every detail from the sash color to the curls in the hair was customized perfectly. It is such a keepsake!',
      rating: 5,
    },
    {
      name: 'Dilshan Silva',
      role: 'Anniversary mini-me dolls',
      comment: 'Ordered a custom mini couple set based on our wedding photo. The similarity is amazing and the packaging frame was solid wood. Excellent craft.',
      rating: 5,
    },
    {
      name: 'Amara Wijesinghe',
      role: 'Crochet flower bouquets',
      comment: 'My daughter loved the mixed flower bouquet. Lavender stems and roses that never fade, knitted with soft milk cotton. Simply wonderful!',
      rating: 5,
    },
  ];

  return (
    <section 
      id="reviews" 
      style={{ 
        padding: '56px 24px', 
        background: '#FFFFFF' 
      }}
    >
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Title */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h2
            style={{
              fontFamily: "'Outfit', 'Playfair Display', serif",
              fontWeight: 800,
              fontSize: '28px',
              color: '#3F2A56',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
            }}
          >
            Hearts & Smiles
            <svg width="20" height="20" viewBox="0 0 24 24" fill="#FDEAF3" stroke="#E978A7" strokeWidth="1.5">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </h2>
          <p 
            style={{ 
              fontFamily: "'Quicksand', sans-serif", 
              fontSize: '13px', 
              color: 'rgba(63,42,86,0.55)', 
              fontWeight: 600,
              marginTop: '6px'
            }}
          >
            Read what our clients say about their bespoke crochet orders.
          </p>
        </div>

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.map((rev, idx) => (
            <div
              key={idx}
              className="bg-white border rounded-[28px] p-6 shadow-2xs hover:shadow-xs transition-shadow relative overflow-hidden flex flex-col justify-between"
              style={{ borderColor: '#F3D7FF' }}
            >
              {/* Quote icon watermark */}
              <div style={{ position: 'absolute', top: '16px', right: '16px', opacity: 0.05, color: '#9B4DE0' }}>
                <Quote className="h-10 w-10" />
              </div>
              
              <div className="space-y-3.5">
                {/* Stars */}
                <div className="flex gap-1">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star key={i} className="h-4.5 w-4.5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                
                {/* Feedback */}
                <p 
                  style={{ 
                    fontFamily: "'Quicksand', sans-serif", 
                    fontSize: '12px', 
                    color: 'rgba(63,42,86,0.75)', 
                    fontWeight: 600,
                    lineHeight: 1.6,
                    fontStyle: 'italic'
                  }}
                >
                  &ldquo;{rev.comment}&rdquo;
                </p>
              </div>

              {/* User Bio */}
              <div className="border-t border-lilac/30 pt-3.5 mt-4 flex items-center gap-3">
                <div 
                  className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs"
                  style={{ backgroundColor: idx % 2 === 0 ? '#F5EAF8' : '#FDEAF3', color: idx % 2 === 0 ? '#9B4DE0' : '#E978A7' }}
                >
                  {rev.name.split(' ').map(n => n.charAt(0)).join('')}
                </div>
                <div>
                  <h4 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '13px', color: '#3F2A56' }}>
                    {rev.name}
                  </h4>
                  <span style={{ fontSize: '10px', color: 'rgba(63,42,86,0.45)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    {rev.role}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
