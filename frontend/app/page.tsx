'use client';

import React, { useState } from 'react';
import HeroSection from '@/components/home/HeroSection';
import HowItWorksSection from '@/components/home/HowItWorksSection';
import CategoriesSection from '@/components/home/CategoriesSection';
import BestSellerSection from '@/components/home/BestSellerSection';
import CustomOrderCTA from '@/components/home/CustomOrderCTA';
import GallerySection from '@/components/home/GallerySection';
import CustomerReviews from '@/components/home/CustomerReviews';
import ContactSection from '@/components/home/ContactSection';

export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const handleSelectCategory = (slug: string | null) => {
    setSelectedCategory(slug);
    // Smooth scroll down to bestsellers section when a category is selected
    const bestSellersElement = document.getElementById('bestsellers');
    if (bestSellersElement) {
      bestSellersElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="space-y-0">
      {/* Hero Section */}
      <HeroSection />

      {/* Featured Handmade Creations */}
      <BestSellerSection selectedCategory={selectedCategory} />

      {/* How Custom Orders Work */}
      <HowItWorksSection />

      {/* Product Categories */}
      <CategoriesSection
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
      />

      {/* Portfolio Gallery */}
      <GallerySection />

      {/* Customer Reviews */}
      <CustomerReviews />

      {/* Custom Commission Booking Box */}
      <CustomOrderCTA />

      {/* Contact Section */}
      <ContactSection />
    </div>
  );
}
