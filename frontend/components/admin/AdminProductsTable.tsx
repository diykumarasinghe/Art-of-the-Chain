'use client';

import React from 'react';
import { Pencil, Trash2, Eye, EyeOff, CheckCircle2, XCircle, Image as ImageIcon } from 'lucide-react';
import { Product } from '../../types';

interface AdminProductsTableProps {
  products: Product[];
  onView: (product: Product) => void;
  onEdit: (product: Product) => void;
  onDelete: (id: string) => void;
  onToggleActive: (product: Product) => void;
  onToggleHide: (product: Product) => void;
  onUploadImage: (product: Product) => void;
}

export default function AdminProductsTable({
  products,
  onView,
  onEdit,
  onDelete,
  onToggleActive,
  onToggleHide,
  onUploadImage,
}: AdminProductsTableProps) {
  
  // Format Category Names for display
  const formatCategory = (category: string) => {
    return category
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  // Render Status Badge
  const renderStatusBadge = (status: Product['status']) => {
    const defaultStatus = status || 'ACTIVE';
    
    switch (defaultStatus) {
      case 'ACTIVE':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-emerald-50 text-emerald-600 border border-emerald-200">
            Active
          </span>
        );
      case 'OUT_OF_STOCK':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-amber-50 text-amber-600 border border-amber-200">
            Out of Stock
          </span>
        );
      case 'HIDDEN':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-gray-50 text-gray-500 border border-gray-200">
            Hidden
          </span>
        );
      case 'CUSTOM_ONLY':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-purple-50 text-purple-600 border border-purple-200">
            Custom Only
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="bg-white border rounded-3xl shadow-sm overflow-hidden" style={{ borderColor: '#F3D7FF' }}>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b text-purple-text/50 font-bold uppercase tracking-wider bg-cream/35" style={{ borderColor: '#F3D7FF' }}>
              <th className="p-4 font-semibold w-16">Image</th>
              <th className="p-4 font-semibold w-1/3">Product Name</th>
              <th className="p-4 font-semibold">Category</th>
              <th className="p-4 font-semibold">Price</th>
              <th className="p-4 font-semibold">Stock</th>
              <th className="p-4 font-semibold">Availability</th>
              <th className="p-4 font-semibold">Badges</th>
              <th className="p-4 font-semibold">Created Date</th>
              <th className="p-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="font-medium text-purple-text">
            {products.length === 0 ? (
              <tr>
                <td colSpan={9} className="text-center py-12 text-purple-text/45 font-bold uppercase bg-white">
                  <div className="space-y-2">
                    <div className="text-sm">No products added yet</div>
                    <div className="text-[10px] text-purple-text/30 font-semibold lowercase">
                      Add crochet products to display them in your catalog.
                    </div>
                  </div>
                </td>
              </tr>
            ) : (
              products.map(product => {
                const formattedDate = product.createdAt 
                  ? new Date(product.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
                  : 'N/A';

                return (
                  <tr key={product.id} className="border-b last:border-b-0 hover:bg-cream/10" style={{ borderColor: '#F3D7FF/30' }}>
                    {/* Image Column */}
                    <td className="p-4">
                      <div className="h-10 w-10 rounded-lg overflow-hidden border border-lilac/50 bg-lavender/20 flex items-center justify-center flex-shrink-0">
                        <img 
                          src={product.imageUrl || '/logo/logo.jpeg'} 
                          alt={product.name} 
                          className="h-full w-full object-cover" 
                          onError={(e) => { (e.target as HTMLImageElement).src = '/logo/logo.jpeg'; }} 
                        />
                      </div>
                    </td>

                    {/* Name & Description Column */}
                    <td className="p-4">
                      <div className="font-bold text-sm leading-tight text-purple-text">{product.name}</div>
                      <div className="text-[10px] text-purple-text/45 line-clamp-1 max-w-xs mt-0.5 leading-relaxed">
                        {product.description}
                      </div>
                    </td>

                    {/* Category Column */}
                    <td className="p-4 font-bold text-purple-text/75">{formatCategory(product.category)}</td>

                    {/* Price Column */}
                    <td className="p-4 font-bold text-purple-primary">
                      LKR {product.price.toLocaleString()}
                    </td>

                    {/* Stock Column */}
                    <td className="p-4 font-bold">
                      {product.status === 'CUSTOM_ONLY' ? (
                        <span className="text-purple-primary font-bold">Quote Req.</span>
                      ) : product.stock === 0 ? (
                        <span className="text-rose-500 font-bold">0 items</span>
                      ) : (
                        <span>{product.stock} items</span>
                      )}
                    </td>

                    {/* Status Column */}
                    <td className="p-4">{renderStatusBadge(product.status)}</td>

                    {/* Badges Column */}
                    <td className="p-4">
                      <div className="flex flex-wrap gap-1 max-w-[150px]">
                        {product.isBestSeller && (
                          <span className="inline-flex px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase bg-pink-light/35 text-pink-accent border border-pink-accent/20">
                            Best Seller
                          </span>
                        )}
                        {product.isNewArrival && (
                          <span className="inline-flex px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase bg-blue-50 text-blue-600 border border-blue-200">
                            New Arrival
                          </span>
                        )}
                        {product.status === 'CUSTOM_ONLY' && (
                          <span className="inline-flex px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase bg-purple-50 text-purple-600 border border-purple-200">
                            Custom Only
                          </span>
                        )}
                        {!product.isBestSeller && !product.isNewArrival && product.status !== 'CUSTOM_ONLY' && (
                          <span className="text-[10px] text-purple-text/30 font-semibold uppercase">-</span>
                        )}
                      </div>
                    </td>

                    {/* Created Date Column */}
                    <td className="p-4 text-[10.5px] font-bold text-purple-text/50">{formattedDate}</td>

                    {/* Actions Column */}
                    <td className="p-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        {/* View Action */}
                        <button 
                          onClick={() => onView(product)}
                          className="inline-flex h-7.5 w-7.5 items-center justify-center rounded-full border border-lilac text-purple-text hover:bg-lavender/30 cursor-pointer transition-colors"
                          title="View Product Details"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        
                        {/* Edit Action */}
                        <button 
                          onClick={() => onEdit(product)}
                          className="inline-flex h-7.5 w-7.5 items-center justify-center rounded-full border border-lilac text-purple-text hover:bg-lavender/30 cursor-pointer transition-colors"
                          title="Edit Specifications"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>

                        {/* Toggle Active / Out of Stock */}
                        <button 
                          onClick={() => onToggleActive(product)}
                          className={`inline-flex h-7.5 w-7.5 items-center justify-center rounded-full border cursor-pointer transition-colors ${
                            product.status === 'ACTIVE' 
                              ? 'border-amber-200 text-amber-600 hover:bg-amber-50' 
                              : 'border-emerald-200 text-emerald-600 hover:bg-emerald-50'
                          }`}
                          title={product.status === 'ACTIVE' ? 'Set Out of Stock' : 'Set Available (Active)'}
                        >
                          {product.status === 'ACTIVE' ? (
                            <XCircle className="h-3.5 w-3.5" />
                          ) : (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          )}
                        </button>

                        {/* Hide / Unhide Action */}
                        <button 
                          onClick={() => onToggleHide(product)}
                          className={`inline-flex h-7.5 w-7.5 items-center justify-center rounded-full border cursor-pointer transition-colors ${
                            product.status === 'HIDDEN' 
                              ? 'border-purple-200 text-purple-600 hover:bg-purple-50' 
                              : 'border-gray-200 text-gray-500 hover:bg-gray-50'
                          }`}
                          title={product.status === 'HIDDEN' ? 'Make Visible' : 'Hide from Store'}
                        >
                          <EyeOff className="h-3.5 w-3.5" />
                        </button>

                        {/* Upload / Edit Image Action */}
                        <button 
                          onClick={() => onUploadImage(product)}
                          className="inline-flex h-7.5 w-7.5 items-center justify-center rounded-full border border-lilac text-purple-text hover:bg-lavender/30 cursor-pointer transition-colors"
                          title="Simulate Image Upload"
                        >
                          <ImageIcon className="h-3.5 w-3.5" />
                        </button>

                        {/* Delete Action */}
                        <button 
                          onClick={() => onDelete(product.id)}
                          className="inline-flex h-7.5 w-7.5 items-center justify-center rounded-full border border-red-200 text-red-500 hover:bg-red-50 cursor-pointer transition-colors"
                          title="Delete Product"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
