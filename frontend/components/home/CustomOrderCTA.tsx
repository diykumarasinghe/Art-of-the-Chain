'use client';

import React from 'react';
import { Heart, Upload, Palette, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

export default function CustomOrderCTA() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  const handleCustomOrderClick = (e: React.MouseEvent) => {
    if (!isAuthenticated) {
      e.preventDefault();
      router.push('/login?redirect=/custom-order');
    }
  };

  return (
    <section id="custom-order" style={{ padding: '40px 24px 56px', background: '#FFFFFF' }}>
      <div
        className="flex flex-col md:flex-row items-center gap-8 md:gap-10"
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          background: 'linear-gradient(135deg, #FDEAF3 0%, #EFE3FF 100%)',
          borderRadius: '28px',
          padding: '40px 48px',
          position: 'relative',
          overflow: 'hidden',
          border: '1.5px solid #F3D7FF',
          boxShadow: '0 8px 32px rgba(155,77,224,0.06)',
        }}
      >
        {/* Left cute illustration/image area */}
        <div
          style={{
            width: '180px',
            height: '180px',
            borderRadius: '24px',
            overflow: 'hidden',
            flexShrink: 0,
            border: '3px solid white',
            boxShadow: '0 8px 24px rgba(155,77,224,0.12)',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/products/pink-bunny-girl-doll.jpeg"
            alt="Custom Crochet Order"
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        </div>

        {/* Center text area */}
        <div style={{ flex: 1, zIndex: 5 }}>
          <h2
            style={{
              fontFamily: "'Outfit', 'Playfair Display', serif",
              fontWeight: 800,
              fontSize: '26px',
              color: '#3F2A56',
              marginBottom: '10px',
            }}
          >
            Want Something Unique?
          </h2>
          <p
            style={{
              fontFamily: "'Quicksand', sans-serif",
              fontWeight: 500,
              fontSize: '13.5px',
              color: 'rgba(63,42,86,0.7)',
              maxWidth: '440px',
              lineHeight: 1.6,
              marginBottom: '20px',
            }}
          >
            Place a custom order and let us bring your ideas to life. We create the perfect handmade gift just for you!
          </p>

          {/* 3 mini steps */}
          <div className="flex flex-col sm:flex-row gap-5 sm:gap-7 items-start">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9B4DE0', boxShadow: '0 2px 6px rgba(155,77,224,0.1)' }}>
                <Upload style={{ width: '14px', height: '14px' }} />
              </div>
              <div>
                <div style={{ fontFamily: "'Quicksand', sans-serif", fontWeight: 700, fontSize: '11px', color: '#3F2A56' }}>Upload</div>
                <div style={{ fontFamily: "'Quicksand', sans-serif", fontWeight: 500, fontSize: '10px', color: 'rgba(63,42,86,0.55)' }}>Reference</div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9B4DE0', boxShadow: '0 2px 6px rgba(155,77,224,0.1)' }}>
                <Palette style={{ width: '14px', height: '14px' }} />
              </div>
              <div>
                <div style={{ fontFamily: "'Quicksand', sans-serif", fontWeight: 700, fontSize: '11px', color: '#3F2A56' }}>Choose</div>
                <div style={{ fontFamily: "'Quicksand', sans-serif", fontWeight: 500, fontSize: '10px', color: 'rgba(63,42,86,0.55)' }}>Color & Size</div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9B4DE0', boxShadow: '0 2px 6px rgba(155,77,224,0.1)' }}>
                <Sparkles style={{ width: '14px', height: '14px' }} />
              </div>
              <div>
                <div style={{ fontFamily: "'Quicksand', sans-serif", fontWeight: 700, fontSize: '11px', color: '#3F2A56' }}>We Create</div>
                <div style={{ fontFamily: "'Quicksand', sans-serif", fontWeight: 500, fontSize: '10px', color: 'rgba(63,42,86,0.55)' }}>with Love</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right CTA button */}
        <div style={{ flexShrink: 0, zIndex: 5 }}>
          <Link
            href="/custom-order"
            onClick={handleCustomOrderClick}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              background: '#9B4DE0',
              color: 'white',
              borderRadius: '999px',
              padding: '14px 28px',
              fontSize: '14px',
              fontFamily: "'Quicksand', sans-serif",
              fontWeight: 700,
              textDecoration: 'none',
              boxShadow: '0 6px 20px rgba(155,77,224,0.35)',
              transition: 'all 0.2s',
              whiteSpace: 'nowrap',
            }}
            className="hover:scale-105 active:scale-95"
          >
            Order Your Custom Now
            <Heart style={{ width: '16px', height: '16px', fill: 'white' }} />
          </Link>
        </div>

        {/* Decorative blobs */}
        <div style={{ position: 'absolute', top: '-40px', right: '-30px', width: '180px', height: '180px', background: 'rgba(255,255,255,0.2)', borderRadius: '50%', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '-30px', left: '-20px', width: '120px', height: '120px', background: 'rgba(253,234,243,0.3)', borderRadius: '50%', pointerEvents: 'none' }} />
      </div>
    </section>
  );
}
