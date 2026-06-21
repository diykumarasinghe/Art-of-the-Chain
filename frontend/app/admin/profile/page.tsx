'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { User, LayoutDashboard, Mail, Phone, MapPin, Shield, CheckCircle, Save } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { api } from '@/services/api';
import AdminLayout from '@/components/admin/AdminLayout';

export default function AdminProfilePage() {
  const { user } = useAuth();
  
  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  // Dashboard states for stats preview
  const [stats, setStats] = useState({ products: 0, orders: 0 });

  useEffect(() => {
    if (!user) return;

    setName(user.name || 'Owner (Admin)');
    setEmail(user.email || 'admin@artofthechain.com');
    
    const savedProfile = localStorage.getItem('aotc_admin_profile');
    if (savedProfile) {
      try {
        const parsed = JSON.parse(savedProfile);
        setPhone(parsed.phone || '+94 76 727 0603');
        setLocation(parsed.location || 'Colombo, Sri Lanka');
      } catch (e) {
        console.error(e);
      }
    } else {
      setPhone('+94 76 727 0603');
      setLocation('Colombo, Sri Lanka');
    }

    // Load stats preview
    const loadStats = async () => {
      try {
        const allOrders = await api.getOrders();
        const allProducts = await api.getProducts();
        setStats({
          products: allProducts.length,
          orders: allOrders.length,
        });
      } catch (e) {
        console.error(e);
      }
    };
    loadStats();
  }, [user]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) {
      alert('Name and Email are required.');
      return;
    }

    // Update global user in localStorage (which will refresh context after reload)
    const updatedUser = { ...user, name, email };
    localStorage.setItem('aotc_user', JSON.stringify(updatedUser));

    // Update custom profile fields
    const customFields = { phone, location };
    localStorage.setItem('aotc_admin_profile', JSON.stringify(customFields));

    setSuccessMsg('Profile settings updated successfully!');
    setTimeout(() => {
      setSuccessMsg('');
      window.location.reload();
    }, 1200);
  };

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header Banner */}
        <div 
          className="relative overflow-hidden rounded-3xl p-6 sm:p-8 border border-lilac/50 bg-gradient-to-r from-[#F5EAF8] via-[#EFE3FF] to-[#FFFFFF] shadow-sm flex flex-col md:flex-row justify-between items-center gap-6"
        >
          <div className="flex items-center gap-4.5 w-full md:w-auto">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center border border-lilac/30 shadow-xs flex-shrink-0">
              <User className="h-8 w-8 text-purple-primary" />
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-pink-accent uppercase tracking-wider">
                Administrator profile 👤
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-purple-text mt-1">
                Profile Management
              </h1>
              <p className="text-xs text-purple-text/60 font-semibold mt-1">
                Manage your owner details, coordinates, shop location, and security settings.
              </p>
            </div>
          </div>

          {/* Quick back link */}
          <div className="flex gap-2 flex-shrink-0 self-start md:self-auto w-full md:w-auto justify-end">
            <Link 
              href="/admin"
              className="flex items-center gap-1.5 px-4.5 py-2.5 rounded-full border border-lilac text-xs font-bold bg-white text-purple-text hover:bg-lavender/30 shadow-sm transition-colors"
            >
              <LayoutDashboard className="h-4 w-4 text-purple-primary" />
              Console Dashboard
            </Link>
          </div>
        </div>

        {/* Profiles Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Summary Card */}
          <div className="lg:col-span-4 space-y-6">
            <div 
              className="bg-white border rounded-[32px] p-6 shadow-sm text-center relative overflow-hidden"
              style={{ borderColor: '#F3D7FF' }}
            >
              {/* Badge sticker */}
              <div className="absolute top-4 right-4 bg-emerald-50 text-[#059669] text-[9px] font-extrabold px-2.5 py-1 rounded-full uppercase border border-emerald-200/20 flex items-center gap-1">
                <Shield className="h-3 w-3" />
                Owner
              </div>

              {/* Avatar circle */}
              <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-[#9B4DE0] to-[#E978A7] p-1.5 mx-auto mt-4 mb-4 shadow-md">
                <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-purple-primary font-display font-extrabold text-2xl">
                  {name ? name.substring(0, 2).toUpperCase() : 'AD'}
                </div>
              </div>

              <h3 className="font-display text-lg font-bold text-purple-text">{name}</h3>
              <p className="text-[10px] font-bold text-purple-text/45 uppercase tracking-wider mt-0.5">Shop Administrator</p>

              {/* Mini details list */}
              <div className="border-t border-b py-4 my-6 space-y-2.5 text-left text-xs font-semibold text-purple-text/85" style={{ borderColor: '#F3D7FF/50' }}>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-pink-accent" />
                  <span className="truncate">{email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-purple-primary" />
                  <span>{phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-purple-primary" />
                  <span>{location}</span>
                </div>
              </div>

              {/* Stats overview box */}
              <div className="grid grid-cols-2 gap-3 bg-white/40 p-4 rounded-2xl border border-lilac/30">
                <div>
                  <div className="text-[9px] font-bold text-purple-text/40 uppercase">Knit items</div>
                  <div className="text-lg font-extrabold text-purple-text mt-0.5">{stats.products}</div>
                </div>
                <div className="border-l border-lilac/30">
                  <div className="text-[9px] font-bold text-purple-text/40 uppercase">Total orders</div>
                  <div className="text-lg font-extrabold text-purple-text mt-0.5">{stats.orders}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Profile Settings Form */}
          <div 
            className="lg:col-span-8 bg-white border rounded-[32px] p-6 sm:p-8 shadow-sm space-y-6"
            style={{ borderColor: '#F3D7FF' }}
          >
            <div>
              <h3 className="font-display text-base font-bold text-purple-text">Profile Information</h3>
              <p className="text-[10px] text-purple-text/50 font-bold uppercase tracking-wider mt-1">Configure your personal contact coordinates</p>
            </div>

            {successMsg && (
              <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200/50 p-4 rounded-2xl text-emerald-800 text-xs font-bold">
                <CheckCircle className="h-4.5 w-4.5 text-emerald-600" />
                {successMsg}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-purple-text/50 uppercase tracking-wider">Display Name</label>
                  <input 
                    type="text" 
                    value={name} 
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-lilac bg-white text-xs text-purple-text font-semibold outline-none focus:border-purple-primary transition-colors"
                    placeholder="Owner (Admin)"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-purple-text/50 uppercase tracking-wider">Email Address</label>
                  <input 
                    type="email" 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-lilac bg-white text-xs text-purple-text font-semibold outline-none focus:border-purple-primary transition-colors"
                    placeholder="admin@artofthechain.com"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-purple-text/50 uppercase tracking-wider">Contact Number</label>
                  <input 
                    type="text" 
                    value={phone} 
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-lilac bg-white text-xs text-purple-text font-semibold outline-none focus:border-purple-primary transition-colors"
                    placeholder="+94 76 727 0603"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-purple-text/50 uppercase tracking-wider">Shop Coordinates Location</label>
                  <input 
                    type="text" 
                    value={location} 
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-lilac bg-white text-xs text-purple-text font-semibold outline-none focus:border-purple-primary transition-colors"
                    placeholder="Colombo, Sri Lanka"
                  />
                </div>
              </div>

              <div className="border-t pt-5 border-lilac/30 flex justify-end">
                <button
                  type="submit"
                  className="flex items-center justify-center gap-1.5 px-6 py-3 bg-purple-primary hover:bg-purple-primary/95 text-white text-xs font-bold rounded-full shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer"
                >
                  <Save className="h-4 w-4" />
                  Save Changes
                </button>
              </div>
            </form>
          </div>

        </div>

      </div>
    </AdminLayout>
  );
}
