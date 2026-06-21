'use client';

import React from 'react';

const GALLERY_IMAGES = Array.from({ length: 16 }, (_, i) => ({
  id: i + 1,
  src: `/gallery/gallery-${i + 1}.jpeg`,
}));

export default function GallerySection() {
  return (
    <section id="gallery" style={{ padding: '48px 0', background: '#FFFFFF', overflow: 'hidden' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px' }}>
        {/* Header */}
        <div
          className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3"
          style={{
            marginBottom: '28px',
          }}
        >
          <h2
            style={{
              fontFamily: "'Outfit', 'Playfair Display', serif",
              fontWeight: 800,
              fontSize: '28px',
              color: '#3F2A56',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            Our Handmade Creations
            <svg width="20" height="20" viewBox="0 0 24 24" fill="#FDEAF3" stroke="#E978A7" strokeWidth="1.5">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </h2>
          <a
            href="https://instagram.com/artofthechain_"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              fontFamily: "'Quicksand', sans-serif",
              fontWeight: 700,
              fontSize: '13px',
              color: '#9B4DE0',
              textDecoration: 'none',
            }}
            className="hover:underline transition-all"
          >
            Follow us on Instagram @artofthechain_
          </a>
        </div>
      </div>

      {/* Horizontal scroll strip with infinite animation */}
      <div style={{ width: '100%', overflow: 'hidden' }}>
        <div className="animate-scroll-left" style={{ display: 'flex', gap: '12px', width: 'max-content' }}>
          {/* Duplicate for seamless loop */}
          {[...GALLERY_IMAGES, ...GALLERY_IMAGES].map((item, index) => (
            <div
              key={`${item.id}-${index}`}
              style={{
                width: '140px',
                height: '140px',
                borderRadius: '16px',
                overflow: 'hidden',
                flexShrink: 0,
                border: '2.5px solid #F3D7FF',
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.src}
                alt={`Gallery ${item.id}`}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: 'block',
                  transition: 'transform 0.3s',
                }}
                onError={(e) => { (e.target as HTMLImageElement).src = '/logo/logo.jpeg'; }}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
