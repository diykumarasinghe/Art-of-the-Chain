'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { LayoutDashboard, Users, X, Layers, ShoppingCart, ChevronRight, RefreshCw } from 'lucide-react';
import { api } from '@/services/api';
import { Order } from '@/types';

// Import modular components
import AdminLayout from '@/components/admin/AdminLayout';
import AdminCustomersTable, { CustomerProfile } from '@/components/admin/AdminCustomersTable';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerProfile[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State for a specific customer's orders
  const [selectedEmail, setSelectedEmail] = useState<string | null>(null);
  const [selectedName, setSelectedName] = useState('');
  const [customerOrders, setCustomerOrders] = useState<Order[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const allOrders = await api.getOrders();
      
      // Aggregate by email
      const customerMap: Record<string, CustomerProfile> = {};

      allOrders.forEach(order => {
        const emailKey = order.customerEmail.toLowerCase().trim();
        if (!customerMap[emailKey]) {
          customerMap[emailKey] = {
            name: order.customerName,
            email: order.customerEmail,
            phone: order.customerPhone,
            orderCount: 0,
            totalSpent: 0,
            lastOrderDate: order.createdAt,
          };
        }

        const profile = customerMap[emailKey];
        profile.orderCount += 1;
        if (order.status !== 'CANCELLED' && order.status !== 'REJECTED') {
          profile.totalSpent += order.totalAmount;
        }
        
        // Compare dates to get the latest order date
        if (new Date(order.createdAt) > new Date(profile.lastOrderDate)) {
          profile.lastOrderDate = order.createdAt;
        }
      });

      setCustomers(Object.values(customerMap));
    } catch (e) {
      console.error('Failed to load customers data', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCustomers();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const handleViewCustomerOrders = async (email: string, name: string) => {
    try {
      const allOrders = await api.getOrders();
      const filtered = allOrders.filter(
        o => o.customerEmail.toLowerCase() === email.toLowerCase()
      );
      setCustomerOrders(filtered);
      setSelectedEmail(email);
      setSelectedName(name);
      setIsModalOpen(true);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Premium Banner */}
        <div 
          className="relative overflow-hidden rounded-3xl p-6 sm:p-8 border border-lilac/50 bg-gradient-to-r from-[#F5EAF8] via-[#EFE3FF] to-[#FFFFFF] shadow-sm flex flex-col lg:flex-row justify-between items-center gap-6"
        >
          {/* Background Blob decoration */}
          <div style={{ position: 'absolute', top: '-60px', left: '-60px', width: '240px', height: '240px', background: 'radial-gradient(circle, rgba(253,234,243,0.5) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4.5 w-full lg:w-auto relative z-10">
            <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center border border-lilac/30 shadow-xs flex-shrink-0">
              <Users className="h-7 w-7 text-purple-primary" />
            </div>
            <div>
              <div className="text-pink-accent text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                Customer profiles database 👥
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-purple-text mt-0.5 leading-tight">
                Customers Overview
              </h1>
              <p className="text-xs text-purple-text/60 font-semibold mt-1 max-w-lg">
                Analyze purchasing frequency, total spent metrics, and contact lists.
              </p>
              
              {/* Primary Action Button */}
              <div className="mt-3.5 flex gap-2">
                <button 
                  onClick={fetchCustomers}
                  className="flex items-center gap-1.5 px-5 py-2.5 bg-purple-primary text-white text-xs font-bold rounded-full shadow-md hover:opacity-90 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                >
                  <RefreshCw className="h-4 w-4" />
                  Refresh Directory
                </button>
              </div>
            </div>
          </div>

          {/* Center-Right: Circle Crochet Preview Image */}
          <div className="hidden xl:flex items-center justify-center flex-shrink-0 select-none pointer-events-none relative w-28 h-28">
            <div className="absolute inset-0 bg-[#EFE3FF]/40 rounded-full animate-pulse" />
            <div className="w-24 h-24 rounded-full overflow-hidden border-3 border-white shadow-md relative z-10">
              <img 
                src="/admin/customers_overview.png" 
                alt="Customers preview" 
                className="w-full h-full object-cover" 
              />
            </div>
          </div>

          {/* Right side: Vertical Stack of links */}
          <div className="flex flex-col gap-2 w-full lg:w-auto relative z-10">
            {[
              { label: 'Console Dashboard', href: '/admin', icon: LayoutDashboard },
              { label: 'Products Catalog', href: '/admin/products', icon: Layers },
              { label: 'Fulfill Orders', href: '/admin/orders', icon: ShoppingCart }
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

        {loading ? (
          <div className="flex h-96 items-center justify-center bg-white rounded-3xl border border-lilac">
            <div className="animate-spin h-8 w-8 border-3 border-purple-primary border-t-transparent rounded-full" />
          </div>
        ) : (
          /* Customers Table Component */
          <AdminCustomersTable 
            customers={customers}
            onViewCustomerOrders={handleViewCustomerOrders}
          />
        )}

      </div>

      {/* Customer Orders Modal */}
      {isModalOpen && selectedEmail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-purple-dark/40 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          
          <div className="relative w-full max-w-xl bg-cream border border-lilac rounded-3xl shadow-2xl overflow-hidden max-h-[85vh] flex flex-col z-10 text-xs font-semibold text-purple-text">
            {/* Header */}
            <div className="px-6 py-4 bg-white border-b flex justify-between items-center" style={{ borderColor: '#F3D7FF' }}>
              <div>
                <h3 className="font-display text-lg font-bold text-purple-text">Orders placed by {selectedName}</h3>
                <span className="text-[10px] text-purple-text/45 mt-0.5">{selectedEmail}</span>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="h-8 w-8 rounded-full border border-lilac flex items-center justify-center text-purple-text hover:bg-lavender/35 cursor-pointer transition-colors"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto flex-1 space-y-4">
              {customerOrders.map(order => (
                <div 
                  key={order.id}
                  className="bg-white border rounded-2xl p-4 shadow-sm space-y-2.5"
                  style={{ borderColor: '#F3D7FF' }}
                >
                  <div className="flex justify-between items-center border-b pb-2" style={{ borderColor: '#F3D7FF' }}>
                    <span className="font-bold font-display text-sm">{order.id.toUpperCase()}</span>
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-lavender text-purple-primary">
                      {order.status}
                    </span>
                  </div>

                  <div className="space-y-1 text-purple-text/80">
                    {order.items.map((item, index) => (
                      <div key={index} className="flex justify-between text-xs font-semibold">
                        <span>{item.name} &times; {item.quantity}</span>
                        <span>LKR {(item.price * item.quantity).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-between items-center text-xs font-bold pt-2 border-t" style={{ borderColor: '#F3D7FF' }}>
                    <span className="text-[10px] text-purple-text/45">{new Date(order.createdAt).toLocaleDateString()}</span>
                    <span className="text-purple-primary font-bold">Total Spent: LKR {order.totalAmount.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-white border-t flex justify-end" style={{ borderColor: '#F3D7FF' }}>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="px-6 py-2.5 bg-purple-primary text-white rounded-full text-xs font-bold cursor-pointer hover:opacity-90 transition-all"
              >
                Close list
              </button>
            </div>

          </div>
        </div>
      )}
    </AdminLayout>
  );
}
