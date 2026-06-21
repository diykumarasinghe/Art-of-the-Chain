'use client';

import React from 'react';
import { Phone, Mail, MapPin, Heart, Send } from 'lucide-react';
import Link from 'next/link';

const TikTokIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.17-2.86-.74-3.94-1.72-.49-.44-.9-1-1.2-1.61-.04 2.44-.04 4.88-.03 7.32-.03 1.54-.42 3.14-1.35 4.4-1.34 1.88-3.71 2.78-5.96 2.5-2.22-.18-4.27-1.57-5.18-3.62-.97-2.11-.69-4.73.74-6.57 1.34-1.75 3.69-2.58 5.85-2.14v4.14c-1.12-.3-2.34-.04-3.23.7-.84.69-1.22 1.81-1.04 2.87.16.99.91 1.84 1.87 2.12.98.3 2.08.08 2.84-.63.63-.58.97-1.42.97-2.27V.02z" />
  </svg>
);

const FacebookIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const InstagramIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

export default function Footer() {
  return (
    <footer>
      {/* ── Main Footer — Dark Purple ── */}
      <div style={{ background: '#2D1B44' }}>
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 auto',
            padding: '56px 24px 44px',
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '36px',
          }}
        >
          {/* Brand Column */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo/logo.jpeg"
                alt="Art of the Chain"
                style={{ width: '48px', height: '48px', borderRadius: '50%', border: '2px solid rgba(255,255,255,0.2)', objectFit: 'cover' }}
              />
              <div>
                <div style={{ fontFamily: "'Dancing Script', cursive", fontWeight: 700, fontSize: '20px', color: 'white', lineHeight: 1.1 }}>Art of the Chain</div>
                <div style={{ fontFamily: "'Quicksand', sans-serif", fontWeight: 500, fontSize: '10px', color: 'rgba(255,255,255,0.5)', letterSpacing: '0.1em' }}>Handmade with love, crafted just for you.</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              {[
                { Icon: InstagramIcon, label: 'Instagram', href: 'https://instagram.com' },
                { Icon: FacebookIcon, label: 'Facebook', href: 'https://facebook.com' },
                { Icon: TikTokIcon, label: 'TikTok', href: 'https://tiktok.com' },
              ].map(({ Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    background: 'rgba(255,255,255,0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'rgba(255,255,255,0.7)',
                    transition: 'all 0.2s',
                    textDecoration: 'none',
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(155,77,224,0.3)'; (e.currentTarget as HTMLElement).style.color = 'white'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.08)'; (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.7)'; }}
                >
                  <Icon style={{ width: '18px', height: '18px' }} />
                </a>
              ))}
            </div>
          </div>

          {/* Shop Links */}
          <div>
            <h3 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '15px', color: 'white', marginBottom: '18px' }}>
              Shop
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {[
                { label: 'All Products', href: '/shop' },
                { label: 'Crochet Dolls', href: '/shop?category=crochet-dolls' },
                { label: 'Crochet Bags', href: '/shop?category=crochet-bags' },
                { label: 'Keychains', href: '/shop?category=keychains' },
                { label: 'Gift Boxes', href: '/shop?category=gift-boxes' },
              ].map(({ label, href }) => (
                <Link
                  key={label}
                  href={href}
                  style={{
                    fontFamily: "'Quicksand', sans-serif",
                    fontWeight: 500,
                    fontSize: '13px',
                    color: 'rgba(255,255,255,0.6)',
                    textDecoration: 'none',
                    transition: 'color 0.15s',
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = 'white'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.6)'; }}
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>

          {/* Customer Care */}
          <div>
            <h3 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '15px', color: 'white', marginBottom: '18px' }}>
              Customer Care
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {[
                { label: 'Track Order', href: '/orders' },
                { label: 'Shipping & Delivery', href: '/about' },
                { label: 'Returns & Exchanges', href: '/about' },
                { label: 'FAQ', href: '/about' },
              ].map(({ label, href }) => (
                <Link
                  key={label}
                  href={href}
                  style={{
                    fontFamily: "'Quicksand', sans-serif",
                    fontWeight: 500,
                    fontSize: '13px',
                    color: 'rgba(255,255,255,0.6)',
                    textDecoration: 'none',
                    transition: 'color 0.15s',
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = 'white'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.6)'; }}
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>

          {/* Newsletter */}
          <div>
            <h3 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '15px', color: 'white', marginBottom: '18px' }}>
              Newsletter
            </h3>
            <p style={{ fontFamily: "'Quicksand', sans-serif", fontWeight: 500, fontSize: '12.5px', color: 'rgba(255,255,255,0.55)', lineHeight: 1.6, marginBottom: '14px' }}>
              Stay updated with our latest collections and offers.
            </p>
            <div style={{ display: 'flex', gap: '0' }}>
              <input
                type="email"
                placeholder="Your email address"
                style={{
                  flex: 1,
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  borderRadius: '12px 0 0 12px',
                  padding: '10px 14px',
                  fontSize: '12px',
                  color: 'white',
                  outline: 'none',
                  fontFamily: "'Quicksand', sans-serif",
                }}
              />
              <button
                style={{
                  background: '#9B4DE0',
                  border: 'none',
                  borderRadius: '0 12px 12px 0',
                  padding: '10px 16px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#8A3DCF'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = '#9B4DE0'; }}
              >
                <Send style={{ width: '16px', height: '16px', color: 'white' }} />
              </button>
            </div>
          </div>
        </div>

        {/* Get in Touch row */}
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px 32px' }}>
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '24px', display: 'flex', gap: '32px', flexWrap: 'wrap' }}>
            {[
              { icon: Phone, text: '+94 76 727 0603' },
              { icon: Mail, text: 'artofthechain@gmail.com' },
              { icon: MapPin, text: 'Sri Lanka' },
            ].map(({ icon: Icon, text }) => (
              <div key={text} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(155,77,224,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#E978A7', flexShrink: 0 }}>
                  <Icon style={{ width: '14px', height: '14px' }} />
                </div>
                <span style={{ fontFamily: "'Quicksand', sans-serif", fontWeight: 600, fontSize: '12.5px', color: 'rgba(255,255,255,0.65)' }}>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Bottom Strip — Deepest Purple ── */}
      <div style={{ background: '#1E0F32', padding: '16px 24px' }}>
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 auto',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <p style={{ fontFamily: "'Quicksand', sans-serif", fontWeight: 600, fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>
            © {new Date().getFullYear()} Art of the Chain. All rights reserved.
          </p>
          <p style={{ fontFamily: "'Quicksand', sans-serif", fontWeight: 600, fontSize: '12px', color: 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', gap: '4px' }}>
            Made with love <Heart style={{ width: '12px', height: '12px', fill: '#E978A7', color: '#E978A7' }} />
          </p>
        </div>
      </div>
    </footer>
  );
}
