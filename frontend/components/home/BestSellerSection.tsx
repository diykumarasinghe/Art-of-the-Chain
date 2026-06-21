'use client';

import React, { useState, useEffect } from 'react';
import { Heart, ShoppingBag, ArrowRight } from 'lucide-react';
import { Product } from '../../types';
import { api } from '../../services/api';
import ProductModal from '../products/ProductModal';

interface BestSellerSectionProps {
  selectedCategory: string | null;
}

const YarnSpinner = () => (
  <svg viewBox="0 0 100 100" className="w-16 h-16 animate-spin" style={{ color: '#9B4DE0' }}>
    <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="4" strokeDasharray="120 60" />
    <circle cx="50" cy="50" r="30" fill="none" stroke="#F3D7FF" strokeWidth="3" />
    <circle cx="50" cy="50" r="20" fill="none" stroke="#FDEAF3" strokeWidth="2" />
  </svg>
);

export default function BestSellerSection({ selectedCategory }: BestSellerSectionProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      const data = await api.getProducts();
      setProducts(data);
      setLoading(false);
    };
    fetchProducts();
  }, []);

  const handleFavoriteToggle = (productId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid opening modal when bookmarking
    setFavorites(prev =>
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  const handleCardClick = (product: Product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const filteredProducts = selectedCategory
    ? products.filter((p) => p.category === selectedCategory)
    : products;

  // Take the first 5 for the "best sellers" row on home
  const displayProducts = filteredProducts.filter(p => p.isBestSeller).slice(0, 5);

  return (
    <section
      id="bestsellers"
      style={{
        padding: '56px 24px',
        background: 'linear-gradient(180deg, #FFFFFF 0%, #F5EAF8 50%, #FFFFFF 100%)',
      }}
    >
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Section Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '32px',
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
            {selectedCategory
              ? selectedCategory.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
              : 'Best Sellers'
            }
            <svg width="20" height="20" viewBox="0 0 24 24" fill="#FDEAF3" stroke="#E978A7" strokeWidth="1.5">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </h2>
          <a
            href="/shop"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontFamily: "'Quicksand', sans-serif",
              fontWeight: 700,
              fontSize: '13px',
              color: '#3F2A56',
              textDecoration: 'none',
              border: '1.5px solid #F3D7FF',
              borderRadius: '999px',
              padding: '8px 18px',
              background: 'white',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#F5EAF8'; (e.currentTarget as HTMLElement).style.borderColor = '#E978A7'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'white'; (e.currentTarget as HTMLElement).style.borderColor = '#F3D7FF'; }}
          >
            View All Products <ArrowRight style={{ width: '14px', height: '14px' }} />
          </a>
        </div>

        {/* Loading */}
        {loading ? (
          <div style={{ display: 'flex', height: '250px', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
              <YarnSpinner />
              <span style={{ fontSize: '11px', fontWeight: 800, color: 'rgba(63,42,86,0.5)', letterSpacing: '0.12em' }}>UNROLLING YARN...</span>
            </div>
          </div>
        ) : displayProducts.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 0', background: 'white', borderRadius: '24px', border: '2px dashed #F3D7FF' }}>
            <ShoppingBag style={{ width: '48px', height: '48px', color: '#EFE3FF', marginBottom: '12px' }} />
            <h3 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '16px', color: '#3F2A56' }}>No items found</h3>
            <p style={{ fontSize: '13px', color: 'rgba(63,42,86,0.6)', marginTop: '4px', maxWidth: '280px', textAlign: 'center' }}>Try another category or contact us for custom requests!</p>
          </div>
        ) : (
          /* Products Grid - responsive styling */
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-5">
            {displayProducts.map((product) => {
              const isFav = favorites.includes(product.id);

              return (
                <div
                  key={product.id}
                  onClick={() => handleCardClick(product)}
                  style={{
                    background: 'white',
                    borderRadius: '20px',
                    border: '1.5px solid #F3D7FF',
                    overflow: 'hidden',
                    transition: 'all 0.25s',
                    cursor: 'pointer',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
                  }}
                  onMouseEnter={e => { 
                    (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 28px rgba(155,77,224,0.15)'; 
                    (e.currentTarget as HTMLElement).style.transform = 'translateY(-4px)'; 
                  }}
                  onMouseLeave={e => { 
                    (e.currentTarget as HTMLElement).style.boxShadow = '0 2px 10px rgba(0,0,0,0.04)'; 
                    (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'; 
                  }}
                >
                  {/* Image Container */}
                  <div style={{ position: 'relative', width: '100%', aspectRatio: '1', overflow: 'hidden', background: '#EFE3FF' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', transition: 'transform 0.3s' }}
                      onError={(e) => { (e.target as HTMLImageElement).src = '/logo/logo.jpeg'; }}
                    />
                    {/* Heart button */}
                    <button
                      onClick={(e) => handleFavoriteToggle(product.id, e)}
                      style={{
                        position: 'absolute',
                        top: '10px',
                        right: '10px',
                        zIndex: 10,
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        background: 'white',
                        border: 'none',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        transition: 'transform 0.15s',
                        color: isFav ? '#E978A7' : 'rgba(63,42,86,0.35)',
                      }}
                      aria-label="Add to Favorites"
                    >
                      <Heart style={{ width: '16px', height: '16px', fill: isFav ? '#E978A7' : 'none' }} />
                    </button>
                  </div>

                  {/* Card Content */}
                  <div style={{ padding: '14px' }} className="flex flex-col justify-between h-[110px]">
                    <div>
                      <h3
                        style={{
                          fontFamily: "'Outfit', sans-serif",
                          fontWeight: 700,
                          fontSize: '13.5px',
                          color: '#3F2A56',
                          lineHeight: 1.3,
                          marginBottom: '3px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {product.name}
                      </h3>
                      <p
                        style={{
                          fontFamily: "'Quicksand', sans-serif",
                          fontWeight: 500,
                          fontSize: '11px',
                          color: 'rgba(63,42,86,0.55)',
                          marginBottom: '8px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {product.description}
                      </p>
                    </div>

                    {/* Price & Badge */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid rgba(243,215,255,0.5)', paddingTop: '8px' }}>
                      <span
                        style={{
                          fontFamily: "'Outfit', sans-serif",
                          fontWeight: 800,
                          fontSize: '14px',
                          color: '#9B4DE0',
                        }}
                      >
                        LKR {product.price.toLocaleString()}
                      </span>
                      <span className="text-[9px] font-bold text-pink-accent bg-pink-light px-2 py-0.5 rounded-full uppercase">
                        Best Seller
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Product Details Modal */}
      <ProductModal 
        product={selectedProduct}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedProduct(null);
        }}
      />
    </section>
  );
}
