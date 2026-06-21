'use client';

import React from 'react';
import { Search } from 'lucide-react';

interface FilterBarProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  sortBy: string;
  setSortBy: (sort: string) => void;
  selectedCategory: string;
  onCategoryChange: (slug: string) => void;
}

const CATEGORY_PILLS = [
  { label: 'All', slug: 'all' },
  { label: 'Crochet Dolls', slug: 'crochet-dolls' },
  { label: 'Crochet Bags', slug: 'crochet-bags' },
  { label: 'Keychains', slug: 'keychains' },
  { label: 'Bouquets', slug: 'bouquets' },
  { label: 'Gift Boxes', slug: 'gift-boxes' },
  { label: 'Accessories', slug: 'accessories' },
  { label: 'Baby Items', slug: 'baby-items' },
  { label: 'Home Decor', slug: 'home-decor' },
  { label: 'Custom Orders', slug: 'custom-orders' },
];

export default function FilterBar({
  searchQuery,
  setSearchQuery,
  sortBy,
  setSortBy,
  selectedCategory,
  onCategoryChange,
}: FilterBarProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row gap-6 justify-between items-stretch lg:items-center">
        {/* Search bar */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-purple-text/45" />
          <input
            type="text"
            placeholder="Search adorable crochet items..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-full border bg-white text-sm text-purple-text font-medium outline-none focus:bg-white transition-colors"
            style={{ borderColor: '#F3D7FF' }}
          />
        </div>

        {/* Sort dropdown */}
        <div className="flex items-center gap-2.5 self-end lg:self-auto">
          <span className="text-xs font-bold text-purple-text/60 uppercase tracking-wider">Sort by</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-full border bg-white px-4 py-2 text-xs font-bold text-purple-text outline-none cursor-pointer"
            style={{ borderColor: '#F3D7FF' }}
          >
            <option value="latest">Latest Arrivals</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Category filter pills */}
      <div className="flex gap-2 flex-wrap">
        {CATEGORY_PILLS.map((pill) => {
          const isSelected = selectedCategory === pill.slug;
          return (
            <button
              key={pill.slug}
              onClick={() => onCategoryChange(pill.slug)}
              className="px-5 py-2 rounded-full text-xs font-bold transition-all shadow-sm cursor-pointer"
              style={{
                background: isSelected ? '#9B4DE0' : 'white',
                color: isSelected ? 'white' : '#3F2A56',
                border: isSelected ? '1.5px solid #9B4DE0' : '1.5px solid #F3D7FF',
              }}
            >
              {pill.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
