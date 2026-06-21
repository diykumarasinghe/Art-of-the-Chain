'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Product } from '@/types';
import { api } from '@/services/api';
import { useSearchParams, useRouter } from 'next/navigation';

// Import modular components
import ShopHero from '@/components/products/ShopHero';
import FilterBar from '@/components/products/FilterBar';
import ProductGrid from '@/components/products/ProductGrid';
import ProductCard from '@/components/products/ProductCard';
import EmptyState from '@/components/products/EmptyState';
import ProductModal from '@/components/products/ProductModal';

function ShopContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // URL State Sync
  const categoryParam = searchParams.get('category') || 'all';

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('latest');
  const [favorites, setFavorites] = useState<string[]>([]);
  
  // Computed Category
  const selectedCategory = categoryParam;

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Reset pagination on category change
  const [prevCategory, setPrevCategory] = useState(categoryParam);
  if (categoryParam !== prevCategory) {
    setPrevCategory(categoryParam);
    setCurrentPage(1);
  }

  // Modal State
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const data = await api.getProducts();
        setProducts(data);
      } catch (e) {
        console.error('Failed to load products', e);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handleFavoriteToggle = (productId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites(prev =>
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  const handleCategoryChange = (categorySlug: string) => {
    // Update URL query parameter
    if (categorySlug === 'all') {
      router.push('/shop');
    } else {
      router.push(`/shop?category=${categorySlug}`);
    }
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    handleCategoryChange('all');
  };

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const handleAddToBasketClick = (product: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    // Open modal to configure quantity and custom notes
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  // Filter and Sort logic
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          product.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-low') {
      return a.price - b.price;
    }
    if (sortBy === 'price-high') {
      return b.price - a.price;
    }
    // 'latest' or fallback
    return b.id.localeCompare(a.id);
  });

  // Paginated Products
  const totalPages = Math.ceil(sortedProducts.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = sortedProducts.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      window.scrollTo({ top: 400, behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-white min-h-screen">
      {/* Shop Hero Banner */}
      <ShopHero />

      {/* Filter and Catalog Section */}
      <section className="py-8 px-6 max-w-6xl mx-auto">
        <FilterBar 
          searchQuery={searchQuery}
          setSearchQuery={(q) => {
            setSearchQuery(q);
            setCurrentPage(1);
          }}
          sortBy={sortBy}
          setSortBy={(s) => {
            setSortBy(s);
            setCurrentPage(1);
          }}
          selectedCategory={selectedCategory}
          onCategoryChange={handleCategoryChange}
        />

        <div className="mt-8">
          {loading ? (
            <div className="flex h-96 items-center justify-center w-full">
              <div className="flex flex-col items-center gap-4">
                <svg viewBox="0 0 100 100" className="w-16 h-16 animate-spin text-purple-primary">
                  <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="4" strokeDasharray="120 60" />
                  <circle cx="50" cy="50" r="30" fill="none" stroke="#F3D7FF" strokeWidth="3" />
                </svg>
                <span className="text-xs font-bold text-purple-text/50 uppercase tracking-widest">Loading Catalog...</span>
              </div>
            </div>
          ) : currentItems.length === 0 ? (
            <EmptyState onClearFilters={handleClearFilters} />
          ) : (
            <div>
              <ProductGrid>
                {currentItems.map(product => (
                  <ProductCard 
                    key={product.id}
                    product={product}
                    isFavorite={favorites.includes(product.id)}
                    onFavoriteToggle={handleFavoriteToggle}
                    onClick={() => handleProductClick(product)}
                    onAddToBasket={(p, e) => handleAddToBasketClick(p, e)}
                  />
                ))}
              </ProductGrid>

              {/* Pagination controls */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-12 pb-8">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white border border-lilac text-purple-text disabled:opacity-40 disabled:cursor-not-allowed hover:bg-lavender/20 transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                    <button
                      key={page}
                      onClick={() => handlePageChange(page)}
                      className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold transition-all cursor-pointer"
                      style={{
                        background: currentPage === page ? '#9B4DE0' : 'white',
                        color: currentPage === page ? 'white' : '#3F2A56',
                        border: currentPage === page ? '1.5px solid #9B4DE0' : '1.5px solid #F3D7FF',
                      }}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white border border-lilac text-purple-text disabled:opacity-40 disabled:cursor-not-allowed hover:bg-lavender/20 transition-colors cursor-pointer"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Product Config/Add-to-cart Dialog */}
      <ProductModal
        product={selectedProduct}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedProduct(null);
        }}
      />
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={
      <div className="bg-white min-h-screen flex items-center justify-center">
        <div className="text-center font-bold text-purple-text">Loading Shop...</div>
      </div>
    }>
      <ShopContent />
    </Suspense>
  );
}
