'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Plus, LayoutDashboard, Layers, ShoppingCart, Users, ChevronRight,
  Package, CheckCircle2, XCircle, Sparkles, Heart, Search, RefreshCw, 
  ChevronLeft, SlidersHorizontal
} from 'lucide-react';
import { api } from '@/services/api';
import { Product } from '@/types';

// Import modular components
import AdminLayout from '@/components/admin/AdminLayout';
import AdminProductsTable from '@/components/admin/AdminProductsTable';
import ProductFormModal from '@/components/admin/ProductFormModal';
import ProductViewModal from '@/components/admin/ProductViewModal';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // View Modal State
  const [viewedProduct, setViewedProduct] = useState<Product | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  // Form Fields
  const [name, setName] = useState('');
  const [category, setCategory] = useState('crochet-dolls');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(0);
  const [imageUrl, setImageUrl] = useState('/products/graduation-girl-pair.jpeg');
  const [stock, setStock] = useState(10);
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [status, setStatus] = useState<Product['status']>('ACTIVE');
  const [isNewArrival, setIsNewArrival] = useState(true);

  // Filters State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const data = await api.getProducts();
      setProducts(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const handleOpenAddModal = () => {
    setModalMode('add');
    setName('');
    setCategory('crochet-dolls');
    setDescription('');
    setPrice(2999);
    setImageUrl('/products/graduation-girl-pair.jpeg');
    setStock(10);
    setIsBestSeller(false);
    setStatus('ACTIVE');
    setIsNewArrival(true);
    setEditingProduct(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (product: Product) => {
    setModalMode('edit');
    setEditingProduct(product);
    setName(product.name);
    setCategory(product.category);
    setDescription(product.description);
    setPrice(product.price);
    setImageUrl(product.imageUrl);
    setStock(product.stock);
    setIsBestSeller(!!product.isBestSeller);
    setStatus(product.status || 'ACTIVE');
    setIsNewArrival(!!product.isNewArrival);
    setIsModalOpen(true);
  };

  const handleOpenViewModal = (product: Product) => {
    setViewedProduct(product);
    setIsViewModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !description || price < 0 || stock < 0) {
      alert('Please fill in all fields correctly.');
      return;
    }

    try {
      // If product status is OUT_OF_STOCK and stock is > 0, set stock to 0 automatically.
      // If product status is ACTIVE and stock is 0, set stock to 10.
      let finalStock = stock;
      let finalStatus = status || 'ACTIVE';
      if (finalStatus === 'OUT_OF_STOCK') {
        finalStock = 0;
      } else if (finalStatus === 'ACTIVE' && stock === 0) {
        finalStock = 10;
      }

      if (modalMode === 'add') {
        await api.addProduct({
          name,
          category,
          description,
          price,
          imageUrl,
          stock: finalStock,
          isBestSeller,
          status: finalStatus,
          isNewArrival,
        });
        alert('Product added successfully!');
      } else if (modalMode === 'edit' && editingProduct) {
        await api.updateProduct(editingProduct.id, {
          name,
          category,
          description,
          price,
          imageUrl,
          stock: finalStock,
          isBestSeller,
          status: finalStatus,
          isNewArrival,
        });
        alert('Product updated successfully!');
      }
      setIsModalOpen(false);
      fetchProducts();
    } catch (err) {
      console.error(err);
      alert('Failed to save product.');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await api.deleteProduct(id);
        alert('Product deleted successfully.');
        fetchProducts();
      } catch (err) {
        console.error(err);
        alert('Failed to delete product.');
      }
    }
  };

  // Quick action: Toggle Active / Out of Stock status
  const handleToggleActive = async (product: Product) => {
    try {
      const nextStatus = product.status === 'ACTIVE' ? 'OUT_OF_STOCK' : 'ACTIVE';
      const nextStock = nextStatus === 'ACTIVE' && product.stock === 0 ? 10 : (nextStatus === 'OUT_OF_STOCK' ? 0 : product.stock);
      
      await api.updateProduct(product.id, {
        status: nextStatus,
        stock: nextStock
      });
      fetchProducts();
    } catch (err) {
      console.error(err);
      alert('Failed to toggle status.');
    }
  };

  // Quick action: Hide / Unhide status
  const handleToggleHide = async (product: Product) => {
    try {
      const nextStatus = product.status === 'HIDDEN' ? 'ACTIVE' : 'HIDDEN';
      await api.updateProduct(product.id, {
        status: nextStatus
      });
      fetchProducts();
    } catch (err) {
      console.error(err);
      alert('Failed to toggle visibility.');
    }
  };

  // Quick action: Simulate Image Upload
  const handleUploadImage = async (product: Product) => {
    // TODO: Connect this mock upload handler to a real backend multipart upload API.
    // Currently, we simulate selection by choosing a random placeholder image.
    const randomPlaceholders = [
      '/products/Family-dolls.jpeg',
      '/products/cute-keychain-set.jpeg',
      '/products/nurse-doll.jpeg',
      '/products/crochet-keychains.jpeg'
    ];
    const chosen = randomPlaceholders[Math.floor(Math.random() * randomPlaceholders.length)];
    
    try {
      await api.updateProduct(product.id, {
        imageUrl: chosen
      });
      alert(`[Simulated Upload] Successfully updated product image path to: ${chosen.split('/').pop()}`);
      fetchProducts();
    } catch (err) {
      console.error(err);
      alert('Failed to update image.');
    }
  };

  // Summary Metrics calculations
  const totalProducts = products.length;
  const activeProducts = products.filter(p => p.status === 'ACTIVE').length;
  const outOfStockProducts = products.filter(p => p.stock === 0 || p.status === 'OUT_OF_STOCK').length;
  const customOnlyProducts = products.filter(p => p.status === 'CUSTOM_ONLY').length;
  const bestSellersCount = products.filter(p => p.isBestSeller).length;

  // Filter and Sort logic
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    const matchesStatus = selectedStatus === 'all' || p.status === selectedStatus;
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-low') {
      return a.price - b.price;
    }
    if (sortBy === 'price-high') {
      return b.price - a.price;
    }
    // Newest
    const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return dateB - dateA;
  });

  // Pagination logic
  const totalItems = sortedProducts.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedProducts = sortedProducts.slice(startIndex, startIndex + pageSize);

  // Reset pagination on filter change
  const handleFilterChange = (filterType: string, value: string) => {
    if (filterType === 'search') setSearchQuery(value);
    if (filterType === 'category') setSelectedCategory(value);
    if (filterType === 'status') setSelectedStatus(value);
    if (filterType === 'sort') setSortBy(value);
    setCurrentPage(1);
  };

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Premium Banner */}
        <div 
          className="relative overflow-hidden rounded-3xl p-6 sm:p-8 border border-lilac/50 bg-gradient-to-r from-[#F5EAF8] via-[#EFE3FF] to-[#FFFFFF] shadow-sm flex flex-col lg:flex-row justify-between items-center gap-6"
        >
          <div style={{ position: 'absolute', top: '-60px', left: '-60px', width: '240px', height: '240px', background: 'radial-gradient(circle, rgba(253,234,243,0.5) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4.5 w-full lg:w-auto relative z-10">
            <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center border border-lilac/30 shadow-xs flex-shrink-0">
              <Layers className="h-7 w-7 text-purple-primary" />
            </div>
            <div>
              <div className="text-pink-accent text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                Storefront Catalog 🧶
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-purple-text mt-0.5 leading-tight">
                Products Catalog
              </h1>
              <p className="text-xs text-purple-text/60 font-semibold mt-1 max-w-md">
                Manage crochet products, custom items, prices, categories, and availability.
              </p>
              
              <div className="mt-3.5 flex gap-2">
                <button 
                  onClick={handleOpenAddModal}
                  className="flex items-center gap-1.5 px-5 py-2.5 bg-purple-primary text-white text-xs font-bold rounded-full shadow-md hover:opacity-90 active:scale-95 transition-all cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Add New Product
                </button>
                <button 
                  onClick={fetchProducts}
                  className="flex items-center gap-1.5 px-4 py-2.5 border border-lilac bg-white text-purple-text hover:bg-lavender/10 text-xs font-bold rounded-full transition-colors cursor-pointer"
                  title="Reload catalog"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Sync
                </button>
              </div>
            </div>
          </div>

          {/* Page-Specific Pastel Crochet Product Image */}
          <div className="hidden xl:flex items-center justify-center flex-shrink-0 select-none pointer-events-none relative w-28 h-28">
            <div className="absolute inset-0 bg-[#EFE3FF]/40 rounded-full animate-pulse" />
            <div className="w-24 h-24 rounded-full overflow-hidden border-3 border-white shadow-md relative z-10">
              <img 
                src="/products/Family-dolls.jpeg" 
                alt="Pastel crochet family portrait" 
                className="w-full h-full object-cover" 
              />
            </div>
          </div>

          {/* Quick links */}
          <div className="flex flex-col gap-2 w-full lg:w-auto relative z-10">
            {[
              { label: 'Console Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
              { label: 'Orders Queue', href: '/admin/orders', icon: ShoppingCart },
              { label: 'Customers Database', href: '/admin/customers', icon: Users }
            ].map((link, idx) => {
              const LinkIcon = link.icon;
              return (
                <Link 
                  key={idx}
                  href={link.href}
                  className="flex items-center justify-between px-4 py-2.5 bg-white border border-lilac hover:bg-lavender/10 text-purple-text text-[11px] font-bold rounded-xl shadow-2xs min-w-[200px] transition-all hover:scale-[1.01]"
                >
                  <div className="flex items-center gap-2">
                    <LinkIcon className="h-4 w-4 text-purple-primary" />
                    <span>{link.label}</span>
                  </div>
                  <ChevronRight className="h-3 w-3 text-purple-text/40" />
                </Link>
              );
            })}
          </div>
        </div>

        {/* Summary Metrics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { label: 'Total Products', value: totalProducts, desc: 'Storefront items', icon: Package, bg: '#EFE3FF', border: '#F3D7FF', color: '#9B4DE0' },
            { label: 'Active Products', value: activeProducts, desc: 'Visible & available', icon: CheckCircle2, bg: '#E6F9F3', border: '#C6F6D5', color: '#059669' },
            { label: 'Out of Stock', value: outOfStockProducts, desc: 'Needs replication', icon: XCircle, bg: '#FFF2CC', border: '#FFEFA6', color: '#B45309' },
            { label: 'Custom Only', value: customOnlyProducts, desc: 'Quotation requests', icon: Sparkles, bg: '#DBEAFE', border: '#BFDBFE', color: '#3B82F6' },
            { label: 'Best Sellers', value: bestSellersCount, desc: 'Top popular products', icon: Heart, bg: '#FDEAF3', border: '#FCD4E8', color: '#E978A7' }
          ].map((card, idx) => {
            const Icon = card.icon;
            return (
              <div key={idx} className="bg-white border rounded-3xl p-5 flex items-center gap-3.5 shadow-xs" style={{ borderColor: card.border }}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: card.bg, color: card.color }}>
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-[9px] font-bold text-purple-text/50 uppercase tracking-wide">{card.label}</span>
                  <div className="text-base font-extrabold text-purple-text mt-0.5">{card.value}</div>
                  <span className="text-[8px] text-purple-text/40 font-bold block mt-0.5">{card.desc}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Product Controls / Filter Card */}
        <div className="bg-white border rounded-[28px] p-5 shadow-2xs space-y-4" style={{ borderColor: '#F3D7FF' }}>
          <div className="flex flex-wrap items-center gap-4">
            
            {/* Search */}
            <div className="flex-1 min-w-[220px] relative">
              <Search className="absolute left-3.5 top-3 h-4.5 w-4.5 text-purple-text/40" />
              <input 
                type="text"
                placeholder="Search by product name..."
                value={searchQuery}
                onChange={e => handleFilterChange('search', e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-lilac text-xs font-semibold text-purple-text bg-white outline-none focus:border-purple-primary placeholder:text-purple-text/30"
              />
            </div>

            {/* Category Filter */}
            <div className="w-44">
              <label className="block text-[9px] font-extrabold text-purple-text/40 uppercase mb-1 tracking-wider flex items-center gap-1">
                Category
              </label>
              <select
                value={selectedCategory}
                onChange={e => handleFilterChange('category', e.target.value)}
                className="w-full bg-white border border-lilac text-xs font-bold text-purple-text px-3 py-2.5 rounded-xl cursor-pointer outline-none"
              >
                <option value="all">All Categories</option>
                <option value="crochet-dolls">Crochet Dolls</option>
                <option value="crochet-bags">Crochet Bags</option>
                <option value="keychains">Keychains</option>
                <option value="bouquets">Bouquets</option>
                <option value="gift-boxes">Gift Boxes</option>
                <option value="accessories">Accessories</option>
                <option value="baby-items">Baby Items</option>
                <option value="home-decor">Home Decor</option>
                <option value="custom-orders">Custom Orders</option>
              </select>
            </div>

            {/* Status Filter */}
            <div className="w-40">
              <label className="block text-[9px] font-extrabold text-purple-text/40 uppercase mb-1 tracking-wider">
                Availability Status
              </label>
              <select
                value={selectedStatus}
                onChange={e => handleFilterChange('status', e.target.value)}
                className="w-full bg-white border border-lilac text-xs font-bold text-purple-text px-3 py-2.5 rounded-xl cursor-pointer outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="OUT_OF_STOCK">Out of Stock</option>
                <option value="HIDDEN">Hidden</option>
                <option value="CUSTOM_ONLY">Custom Only</option>
              </select>
            </div>

            {/* Sorting */}
            <div className="w-40">
              <label className="block text-[9px] font-extrabold text-purple-text/40 uppercase mb-1 tracking-wider">
                Sort Options
              </label>
              <select
                value={sortBy}
                onChange={e => handleFilterChange('sort', e.target.value)}
                className="w-full bg-white border border-lilac text-xs font-bold text-purple-text px-3 py-2.5 rounded-xl cursor-pointer outline-none"
              >
                <option value="newest">Newest First</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>

          </div>
        </div>

        {/* Content Box or Grid */}
        {loading ? (
          <div className="flex h-96 items-center justify-center bg-white rounded-3xl border border-lilac" style={{ borderColor: '#F3D7FF' }}>
            <div className="flex flex-col items-center gap-3">
              <div className="animate-spin h-8 w-8 border-3 border-purple-primary border-t-transparent rounded-full" />
              <div className="text-[10px] uppercase font-bold text-purple-text/40 tracking-wider">Loading product list...</div>
            </div>
          </div>
        ) : products.length === 0 ? (
          /* NO PRODUCTS IN TOTAL CATALOG (Catalog Empty State) */
          <div 
            className="bg-white border rounded-[32px] p-16 text-center space-y-6 relative overflow-hidden"
            style={{ borderColor: '#F3D7FF' }}
          >
            <div className="w-20 h-20 bg-lavender/30 text-purple-primary rounded-full flex items-center justify-center mx-auto border border-lilac/30">
              <Package className="h-10 w-10 text-purple-primary" />
            </div>
            
            <div className="space-y-2">
              <h3 className="font-display text-lg font-bold text-purple-text">No products added yet</h3>
              <p className="text-xs text-purple-text/60 font-semibold max-w-sm mx-auto leading-relaxed">
                Add crochet products to display them in your catalog.
              </p>
            </div>

            <div className="pt-2 flex justify-center">
              <button
                onClick={handleOpenAddModal}
                className="flex items-center gap-1.5 px-6 py-3 bg-purple-primary hover:opacity-90 text-white text-xs font-bold rounded-full shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Add New Product
              </button>
            </div>
          </div>
        ) : filteredProducts.length === 0 ? (
          /* NO MATCHING FILTERED PRODUCTS */
          <div 
            className="bg-white border rounded-[32px] p-16 text-center space-y-6 relative overflow-hidden"
            style={{ borderColor: '#F3D7FF' }}
          >
            <div className="w-16 h-16 bg-lavender/20 text-purple-text/40 rounded-full flex items-center justify-center mx-auto border border-lilac/20">
              <SlidersHorizontal className="h-7 w-7 text-purple-text/40" />
            </div>
            
            <div className="space-y-2">
              <h3 className="font-display text-base font-bold text-purple-text">No matching products found</h3>
              <p className="text-xs text-purple-text/60 font-semibold max-w-sm mx-auto leading-relaxed">
                We couldn't find any products that matched your filters or search keywords. Try adjusting your search query or reset status/category dropdowns.
              </p>
            </div>

            <div className="pt-2 flex justify-center gap-3">
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                  setSelectedStatus('all');
                  setSortBy('newest');
                }}
                className="px-5 py-2.5 bg-white border border-lilac text-purple-text hover:bg-lavender/10 text-xs font-bold rounded-full transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          </div>
        ) : (
          /* RENDER DIRECTORY TABLE */
          <div className="space-y-4">
            <AdminProductsTable 
              products={paginatedProducts}
              onView={handleOpenViewModal}
              onEdit={handleOpenEditModal}
              onDelete={handleDelete}
              onToggleActive={handleToggleActive}
              onToggleHide={handleToggleHide}
              onUploadImage={handleUploadImage}
            />

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="px-6 py-4 bg-white border border-lilac rounded-3xl flex flex-col sm:flex-row justify-between items-center gap-4 shadow-sm" style={{ borderColor: '#F3D7FF' }}>
                <span className="text-[10px] font-bold text-purple-text/50 uppercase">
                  Showing {startIndex + 1} to {Math.min(startIndex + pageSize, totalItems)} of {totalItems} products
                </span>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <button
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      className="h-8 w-8 rounded-xl border border-lilac flex items-center justify-center text-purple-text hover:bg-lavender/30 disabled:opacity-40 cursor-pointer transition-colors"
                    >
                      <ChevronLeft className="h-4.5 w-4.5" />
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`h-8 w-8 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                          currentPage === page
                            ? 'bg-purple-primary text-white border border-purple-primary'
                            : 'border border-lilac text-purple-text hover:bg-lavender/30 bg-white'
                        }`}
                      >
                        {page}
                      </button>
                    ))}
                    <button
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                      className="h-8 w-8 rounded-xl border border-lilac flex items-center justify-center text-purple-text hover:bg-lavender/30 disabled:opacity-40 cursor-pointer transition-colors"
                      style={{ transform: 'rotate(180deg)' }}
                    >
                      <ChevronLeft className="h-4.5 w-4.5" />
                    </button>
                  </div>
                  <select
                    value={pageSize}
                    onChange={e => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
                    className="bg-white border border-lilac text-xs font-bold text-purple-text px-2 py-1.5 rounded-xl cursor-pointer outline-none"
                  >
                    <option value={5}>5 / page</option>
                    <option value={10}>10 / page</option>
                    <option value={20}>20 / page</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        )}

      </div>

      {/* Add / Edit Form Modal Component */}
      <ProductFormModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSave}
        mode={modalMode}
        name={name}
        setName={setName}
        category={category}
        setCategory={setCategory}
        description={description}
        setDescription={setDescription}
        price={price}
        setPrice={setPrice}
        imageUrl={imageUrl}
        setImageUrl={setImageUrl}
        stock={stock}
        setStock={setStock}
        isBestSeller={isBestSeller}
        setIsBestSeller={setIsBestSeller}
        status={status}
        setStatus={setStatus}
        isNewArrival={isNewArrival}
        setIsNewArrival={setIsNewArrival}
      />

      {/* Quick View Spec Modal */}
      <ProductViewModal 
        product={viewedProduct}
        isOpen={isViewModalOpen}
        onClose={() => {
          setIsViewModalOpen(false);
          setViewedProduct(null);
        }}
      />
    </AdminLayout>
  );
}
