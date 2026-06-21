'use client';

import React from 'react';
import { Heart, Sparkles, Gift } from 'lucide-react';

const YarnSkeinIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <rect x="4" y="6" width="16" height="12" rx="4" />
    <path d="M8 6c0 3 1.5 5 4 5s4-2 4-5" />
    <path d="M8 18c0-3 1.5-5 4-5s4 2 4 5" />
    <path d="M4 12h16" strokeDasharray="3 2" />
  </svg>
);

export default function FeatureStrip() {
  const features = [
    { icon: Sparkles, title: '100% Handmade', desc: 'With love and care' },
    { icon: Heart, title: 'Made with Love', desc: 'Bringing smiles' },
    { icon: YarnSkeinIcon, title: 'Premium Yarn', desc: 'Soft, safe & durable' },
    { icon: Gift, title: 'Perfect Gifts', desc: 'For every occasion' },
  ];

  return (
    <section style={{ position: 'relative', zIndex: 20, padding: '0 24px' }}>
      <div
        style={{
          maxWidth: '1200px',
          margin: '-28px auto 0 auto',
          background: 'rgba(255,255,255,0.85)',
          backdropFilter: 'blur(12px)',
          borderRadius: '24px',
          border: '1px solid #F3D7FF',
          boxShadow: '0 4px 24px rgba(155,77,224,0.06)',
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          padding: '20px 0',
        }}
      >
        {features.map((feature, index) => {
          const Icon = feature.icon;
          return (
            <div
              key={index}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                justifyContent: 'center',
                padding: '8px 16px',
                borderRight: index < 3 ? '1px solid #F3D7FF' : 'none',
              }}
            >
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  background: 'rgba(239,227,255,0.5)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  color: '#9B4DE0',
                }}
              >
                <Icon style={{ width: '20px', height: '20px' }} />
              </div>
              <div>
                <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '13px', color: '#3F2A56' }}>
                  {feature.title}
                </div>
                <div style={{ fontFamily: "'Quicksand', sans-serif", fontWeight: 500, fontSize: '11px', color: 'rgba(63,42,86,0.55)' }}>
                  {feature.desc}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
