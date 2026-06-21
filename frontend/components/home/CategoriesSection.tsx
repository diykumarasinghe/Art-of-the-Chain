'use client';

import React from 'react';

interface CategoriesSectionProps {
  selectedCategory: string | null;
  onSelectCategory: (slug: string | null) => void;
}

const CATEGORY_CARDS = [
  { slug: 'crochet-dolls', label: 'Crochet Dolls', image: '/products/graduation-girl-pair.jpeg' },
  { slug: 'crochet-bags', label: 'Crochet Bags', image: '/products/Family-dolls.jpeg' },
  { slug: 'keychains', label: 'Keychains', image: '/products/duck-keychains.jpeg' },
  { slug: 'bouquets', label: 'Bouquets', image: '/products/flower-bouquet.jpeg' },
  { slug: 'gift-boxes', label: 'Gift Boxes', image: '/products/gift-bouquet-set.jpeg' },
  { slug: 'accessories', label: 'Accessories', image: '/products/crochet-keychains.jpeg' },
  { slug: 'baby-items', label: 'Baby Items', image: '/products/pink-bear.jpeg' },
  { slug: 'home-decor', label: 'Home Decor', image: '/products/sunflower-frame.jpeg' },
  { slug: 'custom-orders', label: 'Custom Orders', image: '/products/couple-mini.jpeg' },
];

export default function CategoriesSection({
  selectedCategory,
  onSelectCategory,
}: CategoriesSectionProps) {
  return (
    <section id="categories" style={{ padding: '56px 24px', background: '#FFFFFF' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Title */}
        <h2
          style={{
            fontFamily: "'Outfit', 'Playfair Display', serif",
            fontWeight: 800,
            fontSize: '28px',
            color: '#3F2A56',
            textAlign: 'center',
            marginBottom: '36px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
          }}
        >
          Explore Categories
          <svg width="20" height="20" viewBox="0 0 24 24" fill="#FDEAF3" stroke="#E978A7" strokeWidth="1.5">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </h2>

        {/* 9 cards responsive grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-9 gap-4">
          {CATEGORY_CARDS.map((cat) => {
            const isSelected = selectedCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                onClick={() => onSelectCategory(cat.slug === selectedCategory ? null : cat.slug)}
                style={{
                  background: 'white',
                  border: isSelected ? '2px solid #9B4DE0' : '1.5px solid #F3D7FF',
                  borderRadius: '20px',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  padding: 0,
                  transition: 'all 0.2s',
                  boxShadow: isSelected ? '0 4px 16px rgba(155,77,224,0.2)' : '0 2px 8px rgba(0,0,0,0.04)',
                  transform: isSelected ? 'scale(1.03)' : 'scale(1)',
                }}
                onMouseEnter={e => { if (!isSelected) (e.currentTarget as HTMLElement).style.boxShadow = '0 6px 20px rgba(155,77,224,0.1)'; (e.currentTarget as HTMLElement).style.transform = 'scale(1.03)'; }}
                onMouseLeave={e => { if (!isSelected) (e.currentTarget as HTMLElement).style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)'; (e.currentTarget as HTMLElement).style.transform = isSelected ? 'scale(1.03)' : 'scale(1)'; }}
              >
                <div style={{ width: '100%', aspectRatio: '1', overflow: 'hidden', background: '#EFE3FF' }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cat.image}
                    alt={cat.label}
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
                <div
                  style={{
                    padding: '10px 8px',
                    fontFamily: "'Quicksand', sans-serif",
                    fontWeight: 700,
                    fontSize: '11px',
                    color: '#3F2A56',
                    textAlign: 'center',
                  }}
                >
                  {cat.label}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
