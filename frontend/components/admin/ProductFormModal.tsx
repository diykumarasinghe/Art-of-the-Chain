'use client';

import React from 'react';
import { Sparkles, X } from 'lucide-react';
import { Product } from '../../types';

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  mode: 'add' | 'edit';
  name: string;
  setName: (val: string) => void;
  category: string;
  setCategory: (val: string) => void;
  description: string;
  setDescription: (val: string) => void;
  price: number;
  setPrice: (val: number) => void;
  imageUrl: string;
  setImageUrl: (val: string) => void;
  stock: number;
  setStock: (val: number) => void;
  isBestSeller: boolean;
  setIsBestSeller: (val: boolean) => void;
  status: Product['status'];
  setStatus: (val: Product['status']) => void;
  isNewArrival: boolean;
  setIsNewArrival: (val: boolean) => void;
}

const AVAILABLE_IMAGES = [
  '/products/graduation-girl-pair.jpeg',
  '/products/GraduGirl-bouquet.jpeg',
  '/products/couple-mini.jpeg',
  '/products/custom-boy-doll-suit.jpeg',
  '/products/nurse-doll-standing.jpeg',
  '/products/nurse-doll.jpeg',
  '/products/flower-bouquet.jpeg',
  '/products/mixed-flower-pot.jpeg',
  '/products/bunny-carrot-keychain.jpeg',
  '/products/duck-keychains.jpeg',
  '/products/sunflower-frame.jpeg',
  '/products/Family-dolls.jpeg',
  '/products/gift-bouquet-set.jpeg',
  '/products/pink-graduation-bear.jpeg',
  '/products/crochet-keychains.jpeg',
  '/products/yellow-doll-frame.jpeg',
  '/products/GraduGirl-purple-bouquet.jpeg',
  '/products/black-graduation-girl.jpeg',
  '/products/blue-flower-bouquet.jpeg',
  '/products/blue-flower-pot.jpeg',
  '/products/bunny-bouquet.jpeg',
  '/products/bunny-couple-red-flowers.jpeg',
  '/products/custom-boy-doll.jpeg',
  '/products/cute-keychain-set.jpeg',
  '/products/doll-team-set.jpeg',
  '/products/hanging-duck-flower.jpeg',
  '/products/mixed-flower-bouquet.jpeg',
  '/products/rose-bouquet-black.jpeg',
  '/products/red-doll-frame.jpeg',
  '/products/yellow-doll-frame-2.jpeg',
  '/products/red-girl-doll.jpeg',
  '/products/pink-bunny-girl-doll.jpeg',
  '/products/pink-dress-doll.jpeg',
  '/products/purple-doll.jpeg',
  '/products/purple-flower-bouquet.jpeg',
  '/products/white-dress-doll.jpeg'
];

export default function ProductFormModal({
  isOpen,
  onClose,
  onSubmit,
  mode,
  name,
  setName,
  category,
  setCategory,
  description,
  setDescription,
  price,
  setPrice,
  imageUrl,
  setImageUrl,
  stock,
  setStock,
  isBestSeller,
  setIsBestSeller,
  status,
  setStatus,
  isNewArrival,
  setIsNewArrival,
}: ProductFormModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-purple-dark/40 backdrop-blur-sm" onClick={onClose} />
      
      {/* Form Card */}
      <form 
        onSubmit={onSubmit}
        className="relative w-full max-w-lg bg-cream border border-lilac rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col z-10"
      >
        {/* Modal Header */}
        <div className="px-6 py-4 bg-white border-b flex justify-between items-center" style={{ borderColor: '#F3D7FF' }}>
          <h3 className="font-display text-lg font-bold text-purple-text flex items-center gap-1.5">
            <Sparkles className="h-5 w-5 text-purple-primary" />
            {mode === 'add' ? 'Add Storefront Product' : 'Edit Product Specifications'}
          </h3>
          <button 
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-full border border-lilac flex items-center justify-center text-purple-text hover:bg-lavender/30 cursor-pointer transition-colors"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4 text-xs font-semibold text-purple-text">
          <div>
            <label className="block text-[10px] font-bold text-purple-text/60 uppercase tracking-wider mb-1">Product Name *</label>
            <input 
              type="text" required placeholder="e.g. Lavender Doll Set" value={name} onChange={e => setName(e.target.value)}
              className="w-full rounded-xl border border-lilac bg-white p-3 text-xs text-purple-text font-medium outline-none focus:border-purple-primary/45 transition-colors"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-purple-text/60 uppercase tracking-wider mb-1">Store Category *</label>
              <select 
                value={category} onChange={e => setCategory(e.target.value)}
                className="w-full rounded-xl border border-lilac bg-white p-3 text-xs text-purple-text font-bold outline-none cursor-pointer"
              >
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
            <div>
              <label className="block text-[10px] font-bold text-purple-text/60 uppercase tracking-wider mb-1">Availability Status *</label>
              <select 
                value={status} onChange={e => setStatus(e.target.value as any)}
                className="w-full rounded-xl border border-lilac bg-white p-3 text-xs text-purple-text font-bold outline-none cursor-pointer"
              >
                <option value="ACTIVE">ACTIVE (Available)</option>
                <option value="OUT_OF_STOCK">OUT OF STOCK</option>
                <option value="HIDDEN">HIDDEN (Invisible)</option>
                <option value="CUSTOM_ONLY">CUSTOM ONLY</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-purple-text/60 uppercase tracking-wider mb-1">Store price (LKR) *</label>
              <input 
                type="number" required placeholder="2499" value={price} onChange={e => setPrice(Number(e.target.value))}
                className="w-full rounded-xl border border-lilac bg-white p-3 text-xs text-purple-text font-medium outline-none focus:border-purple-primary/45 transition-colors"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-purple-text/60 uppercase tracking-wider mb-1">Stock count *</label>
              <input 
                type="number" required placeholder="10" value={stock} onChange={e => setStock(Number(e.target.value))}
                className="w-full rounded-xl border border-lilac bg-white p-3 text-xs text-purple-text font-medium outline-none focus:border-purple-primary/45 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-purple-text/60 uppercase tracking-wider mb-1">Image Asset Path / Upload *</label>
            <div className="flex flex-col gap-2">
              <div className="flex gap-3 items-center">
                <div className="w-14 h-14 rounded-xl border border-lilac overflow-hidden bg-white flex-shrink-0">
                  <img src={imageUrl || '/logo/logo.jpeg'} alt="Thumbnail Preview" className="h-full w-full object-cover" onError={(e) => { (e.target as HTMLImageElement).src = '/logo/logo.jpeg'; }} />
                </div>
                <div className="flex-1 space-y-1.5">
                  <select 
                    value={AVAILABLE_IMAGES.includes(imageUrl) ? imageUrl : ''} 
                    onChange={e => e.target.value && setImageUrl(e.target.value)}
                    className="w-full rounded-xl border border-lilac bg-white p-2.5 text-xs text-purple-text font-bold outline-none cursor-pointer"
                  >
                    <option value="">-- Enter Custom Path Below or Select Sample --</option>
                    {AVAILABLE_IMAGES.map(img => (
                      <option key={img} value={img}>{img.split('/').pop()}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="Or enter custom URL/path..."
                    value={imageUrl}
                    onChange={e => setImageUrl(e.target.value)}
                    className="w-full rounded-xl border border-lilac bg-white p-2.5 text-xs text-purple-text font-medium outline-none focus:border-purple-primary/45"
                  />
                </div>
              </div>
              
              <div className="flex justify-between items-center bg-lavender/10 border border-lilac/30 rounded-xl p-2.5">
                <span className="text-[10px] text-purple-text/50 font-bold">Simulated File Upload</span>
                <button
                  type="button"
                  onClick={() => {
                    // TODO: Connect this mock upload handler to a real backend multipart upload API.
                    // Currently, we simulate selection by choosing a random placeholder image.
                    const randomPlaceholders = [
                      '/products/Family-dolls.jpeg',
                      '/products/cute-keychain-set.jpeg',
                      '/products/nurse-doll.jpeg',
                      '/products/crochet-keychains.jpeg'
                    ];
                    const chosen = randomPlaceholders[Math.floor(Math.random() * randomPlaceholders.length)];
                    setImageUrl(chosen);
                    alert(`[Simulated Upload] Successfully selected local asset: ${chosen.split('/').pop()}`);
                  }}
                  className="px-3.5 py-1.5 bg-white border border-lilac hover:bg-lavender/35 text-purple-primary text-[10px] font-bold rounded-lg transition-colors cursor-pointer shadow-3xs"
                >
                  Choose File (Simulated)
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6 pt-2">
            <div className="flex items-center gap-2 font-semibold">
              <input 
                type="checkbox" id="bestSellerCheck" checked={isBestSeller} onChange={e => setIsBestSeller(e.target.checked)}
                className="h-4.5 w-4.5 text-purple-primary accent-purple-primary cursor-pointer"
              />
              <label htmlFor="bestSellerCheck" className="text-xs font-bold text-purple-text cursor-pointer select-none">Mark Best Seller</label>
            </div>
            <div className="flex items-center gap-2 font-semibold">
              <input 
                type="checkbox" id="newArrivalCheck" checked={isNewArrival} onChange={e => setIsNewArrival(e.target.checked)}
                className="h-4.5 w-4.5 text-purple-primary accent-purple-primary cursor-pointer"
              />
              <label htmlFor="newArrivalCheck" className="text-xs font-bold text-purple-text cursor-pointer select-none">Mark New Arrival</label>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-purple-text/60 uppercase tracking-wider mb-1">Full Description *</label>
            <textarea 
              required placeholder="Provide details on features, packaging sashes, scepter, customized hairstyles..."
              rows={3} value={description} onChange={e => setDescription(e.target.value)}
              className="w-full rounded-xl border border-lilac bg-white p-3 text-xs text-purple-text font-medium outline-none focus:border-purple-primary/45 transition-colors resize-none"
            />
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-white border-t flex gap-3 justify-end" style={{ borderColor: '#F3D7FF' }}>
          <button 
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-full border border-lilac text-xs font-bold bg-white text-purple-text hover:bg-lavender/35 cursor-pointer transition-colors"
          >
            Cancel
          </button>
          <button 
            type="submit"
            className="px-6 py-2.5 bg-purple-primary text-white rounded-full text-xs font-bold shadow-sm hover:opacity-90 cursor-pointer transition-all"
          >
            Save specifications
          </button>
        </div>
      </form>
    </div>
  );
}
