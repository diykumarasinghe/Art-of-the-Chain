'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ShoppingBag, Heart } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

/* ── SVG Decorations ── */
const YarnBallSVG = () => (
  <svg viewBox="0 0 100 100" style={{ width: '68px', height: '68px' }} className="drop-shadow-md select-none pointer-events-none">
    <circle cx="50" cy="50" r="42" fill="#FDEAF3" stroke="#9B4DE0" strokeWidth="1.5" opacity="0.7" />
    <path d="M14,50 Q50,12 86,50" fill="none" stroke="#9B4DE0" strokeWidth="1.8" opacity="0.35" />
    <path d="M14,50 Q50,88 86,50" fill="none" stroke="#9B4DE0" strokeWidth="1.8" opacity="0.35" />
    <path d="M50,14 Q14,50 50,86" fill="none" stroke="#9B4DE0" strokeWidth="1.8" opacity="0.35" />
    <path d="M50,14 Q86,50 50,86" fill="none" stroke="#9B4DE0" strokeWidth="1.8" opacity="0.35" />
    <path d="M28,28 Q50,62 72,72" fill="none" stroke="#9B4DE0" strokeWidth="1.2" opacity="0.25" />
    <path d="M28,72 Q50,38 72,28" fill="none" stroke="#9B4DE0" strokeWidth="1.2" opacity="0.25" />
    <path d="M50,92 C60,110 30,115 42,128" fill="none" stroke="#9B4DE0" strokeWidth="1.5" opacity="0.35" />
  </svg>
);

const DottedYarnPath = () => (
  <svg
    viewBox="0 0 400 140"
    style={{
      position: 'absolute',
      left: '34%',
      top: '42%',
      width: '260px',
      height: '100px',
      opacity: 0.3,
      zIndex: 2,
      pointerEvents: 'none',
    }}
    fill="none"
  >
    <path
      d="M0,70 C60,10 120,130 200,60 C280,0 340,120 400,70"
      stroke="#9B4DE0"
      strokeWidth="2"
      strokeDasharray="6 6"
    />
  </svg>
);

const SparklesSVG = ({ size = 18, color = '#EFE3FF' }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color} style={{ display: 'block' }}>
    <path d="M12 2L13.5 8.5L20 10L13.5 11.5L12 18L10.5 11.5L4 10L10.5 8.5Z" />
  </svg>
);

const FlowerDecorSVG = ({ size = 24, color = '#FDEAF3' }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ display: 'block' }}>
    <circle cx="12" cy="8" r="3.5" fill={color} stroke="#E978A7" strokeWidth="0.8" />
    <circle cx="8" cy="12" r="3.5" fill={color} stroke="#E978A7" strokeWidth="0.8" />
    <circle cx="16" cy="12" r="3.5" fill={color} stroke="#E978A7" strokeWidth="0.8" />
    <circle cx="12" cy="16" r="3.5" fill={color} stroke="#E978A7" strokeWidth="0.8" />
    <circle cx="12" cy="12" r="2" fill="#FFFFFF" stroke="#E978A7" strokeWidth="0.8" />
  </svg>
);

const HeartDecorSVG = ({ color = '#FDEAF3', size = 22 }: { color?: string; size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill={color} stroke="#E978A7" strokeWidth="1.5" style={{ display: 'inline-block', verticalAlign: 'middle' }}>
    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
  </svg>
);

export default function HeroSection() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  const handleCustomOrderClick = (e: React.MouseEvent) => {
    if (!isAuthenticated) {
      e.preventDefault();
      router.push('/login?redirect=/custom-order');
    }
  };

  return (
    <section
      className="relative overflow-hidden w-full"
      style={{
        background: 'linear-gradient(140deg, #FFFFFF 0%, #F5EAF8 30%, #EFE3FF 65%, #FFFFFF 100%)',
      }}
    >
      {/* Soft background gradient blobs */}
      <div style={{ position: 'absolute', top: '-100px', left: '-100px', width: '480px', height: '480px', background: 'radial-gradient(circle, rgba(253,234,243,0.4) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '-60px', right: '60px', width: '380px', height: '380px', background: 'radial-gradient(circle, rgba(239,227,255,0.35) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', top: '30%', left: '50%', width: '300px', height: '300px', background: 'radial-gradient(circle, rgba(243,215,255,0.2) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />

      {/* max-width container */}
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'flex',
          alignItems: 'stretch',
          minHeight: '520px',
          position: 'relative',
        }}
      >
        {/* ── LEFT COLUMN — 45% ── */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          style={{
            width: '45%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            paddingTop: '56px',
            paddingBottom: '56px',
            paddingLeft: '40px',
            paddingRight: '20px',
            position: 'relative',
            zIndex: 10,
          }}
        >
          {/* Tagline pill */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              alignSelf: 'flex-start',
              background: 'rgba(253,234,243,0.6)',
              border: '1px solid rgba(233,120,167,0.25)',
              borderRadius: '999px',
              padding: '5px 14px',
              fontSize: '10px',
              fontWeight: 700,
              color: '#9B4DE0',
              letterSpacing: '0.1em',
              marginBottom: '20px',
            }}
          >
            <HeartDecorSVG size={12} color="#FDEAF3" />
            HANDMADE WITH LOVE
          </div>

          {/* Main H1 heading */}
          <h1
            style={{
              fontFamily: "'Outfit', 'Playfair Display', Georgia, serif",
              fontWeight: 800,
              fontSize: 'clamp(30px, 3.6vw, 48px)',
              lineHeight: 1.16,
              color: '#3F2A56',
              marginBottom: '16px',
            }}
          >
            Handmade Crochet
            <br />
            Gifts Crafted
            <br />
            <span
              style={{
                fontFamily: "'Dancing Script', Georgia, cursive",
                fontStyle: 'italic',
                fontWeight: 700,
                color: '#E978A7',
                fontSize: 'clamp(38px, 4.8vw, 62px)',
                lineHeight: 1.0,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              with Love
              <HeartDecorSVG color="#FDEAF3" size={28} />
            </span>
          </h1>

          {/* Description */}
          <p
            style={{
              fontFamily: "'Quicksand', sans-serif",
              fontWeight: 500,
              fontSize: '14.5px',
              lineHeight: 1.7,
              color: 'rgba(63,42,86,0.65)',
              maxWidth: '380px',
              marginBottom: '28px',
            }}
          >
            Custom dolls, graduation gifts, flower bouquets and personalized key tags — every piece is made with care and creativity.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
            <Link
              href="/custom-order"
              onClick={handleCustomOrderClick}
              className="hover:opacity-90 hover:scale-105 transition-all"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: '#9B4DE0',
                borderRadius: '999px',
                padding: '13px 28px',
                fontSize: '14px',
                fontFamily: "'Quicksand', sans-serif",
                fontWeight: 700,
                color: 'white',
                textDecoration: 'none',
                boxShadow: '0 6px 20px rgba(155,77,224,0.3)',
              }}
            >
              <Heart style={{ width: '16px', height: '16px', fill: 'white', color: 'white' }} />
              Order Custom
            </Link>
            <Link
              href="/gallery"
              className="hover:scale-105 transition-all"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: 'white',
                border: '1.8px solid #F3D7FF',
                borderRadius: '999px',
                padding: '11px 24px',
                fontSize: '14px',
                fontFamily: "'Quicksand', sans-serif",
                fontWeight: 700,
                color: '#3F2A56',
                textDecoration: 'none',
                boxShadow: '0 2px 10px rgba(243,215,255,0.5)',
              }}
            >
              <ShoppingBag style={{ width: '16px', height: '16px', color: '#E978A7' }} />
              Browse Gallery
            </Link>
          </div>

          {/* Slide-indicator dots */}
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginTop: '36px' }}>
            <span style={{ width: '24px', height: '8px', borderRadius: '999px', background: '#9B4DE0', display: 'block' }} />
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#EFE3FF', display: 'block' }} />
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#EFE3FF', display: 'block' }} />
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#EFE3FF', display: 'block' }} />
          </div>

          {/* Floating decorations on left */}
          <div className="animate-soft-float" style={{ position: 'absolute', top: '45px', right: '14px', zIndex: 20 }}>
            <SparklesSVG size={18} color="#EFE3FF" />
          </div>
          <div className="animate-soft-float" style={{ position: 'absolute', bottom: '80px', left: '10px', zIndex: 20, animationDelay: '1.5s' }}>
            <FlowerDecorSVG size={20} color="#FDEAF3" />
          </div>
        </motion.div>

        {/* ── DOTTED YARN PATH ── */}
        <DottedYarnPath />

        {/* ── YARN BALL at column junction ── */}
        <motion.div
          className="animate-soft-float"
          style={{ position: 'absolute', left: 'calc(45% - 34px)', top: '44%', zIndex: 20 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.8 }}
        >
          <YarnBallSVG />
        </motion.div>

        {/* ── RIGHT COLUMN — 55% (AI hero image) ── */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.9, delay: 0.25 }}
          style={{
            width: '55%',
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            paddingTop: '12px',
            paddingBottom: '12px',
          }}
        >
          {/* Large pastel blob behind the image */}
          <div
            style={{
              position: 'absolute',
              top: '4px',
              left: '16px',
              right: '-4px',
              bottom: '4px',
              background: 'linear-gradient(155deg, rgba(253,234,243,0.4) 0%, rgba(239,227,255,0.45) 45%, rgba(243,215,255,0.3) 100%)',
              borderRadius: '55% 45% 50% 50% / 60% 55% 45% 40%',
              zIndex: 1,
            }}
          />

          {/* Hero product image — large scalloped/oval blob clip */}
          <div
            style={{
              position: 'relative',
              zIndex: 5,
              width: '85%',
              height: '500px',
              borderRadius: '48% 52% 44% 56% / 56% 48% 52% 44%',
              overflow: 'hidden',
              boxShadow: '0 28px 70px rgba(155,77,224,0.15)',
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/products/hero-graduation-doll.png"
              alt="Cute Crochet Graduation Doll with Flower Bouquet"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center top',
                display: 'block',
              }}
            />
          </div>

          {/* Logo sticker overlay — top right */}
          <div style={{ position: 'absolute', top: '18px', right: '12px', zIndex: 20 }}>
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                border: '3px solid white',
                overflow: 'hidden',
                boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
                background: '#FFFFFF',
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo/logo.jpeg"
                alt="Art of the Chain logo"
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
            </div>
            <div
              style={{
                position: 'absolute',
                bottom: '-3px',
                left: '50%',
                transform: 'translateX(-50%)',
                whiteSpace: 'nowrap',
                fontSize: '6px',
                fontWeight: 700,
                color: '#3F2A56',
                background: 'white',
                borderRadius: '999px',
                padding: '1px 5px',
                border: '1px solid #F3D7FF',
                letterSpacing: '0.04em',
              }}
            >
              Art of the Chain
            </div>
          </div>

          {/* Floating decorations near image */}
          <div className="animate-soft-float" style={{ position: 'absolute', top: '24px', left: '24px', zIndex: 20, animationDelay: '0.8s' }}>
            <SparklesSVG size={20} color="#EFE3FF" />
          </div>
          <div className="animate-soft-float" style={{ position: 'absolute', bottom: '48px', right: '8px', zIndex: 20, animationDelay: '2s' }}>
            <FlowerDecorSVG size={22} color="#FDEAF3" />
          </div>
          <div className="animate-soft-float" style={{ position: 'absolute', top: '50%', right: '0px', zIndex: 20, animationDelay: '1.2s' }}>
            <HeartDecorSVG color="#FDEAF3" size={18} />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
