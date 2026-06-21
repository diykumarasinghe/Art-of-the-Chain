'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingBag, Menu, X, User, LogOut, Search, Heart, ChevronDown, LayoutDashboard, ShoppingCart, Bell } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCart } from '../../hooks/useCart';
import { useAuth } from '../../hooks/useAuth';
import { api } from '../../services/api';

export default function Navbar() {
  const pathname = usePathname();
  const { cartCount } = useCart();
  const { user, isAuthenticated, logout } = useAuth();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsUserDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (isAuthenticated) {
      const fetchUnreadCount = async () => {
        try {
          const data = await api.getNotifications();
          const unread = (data.notifications || []).filter((n: any) => !n.read).length;
          setUnreadCount(unread);
        } catch (e) {
          console.error('Error fetching notifications in navbar', e);
        }
      };
      
      fetchUnreadCount();
      const interval = setInterval(fetchUnreadCount, 30000);
      return () => clearInterval(interval);
    } else {
      setUnreadCount(0);
    }
  }, [isAuthenticated]);

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'Gallery', href: '/gallery' },
    { label: 'All Products', href: '/shop' },
    { label: 'Custom Order', href: '/custom-order' },
    { label: 'Track Order', href: '/track-order' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ];

  return (
    <header
      className="sticky top-0 z-40 w-full"
      style={{
        background: 'rgba(255,255,255,0.92)',
        backdropFilter: 'blur(18px)',
        WebkitBackdropFilter: 'blur(18px)',
        borderBottom: '1.5px solid #EADAF5',
      }}
    >
      <div className="w-full flex items-center justify-between px-6 md:px-10" style={{ height: '90px' }}>
        
        {/* ── LEFT: Logo + Brand ── */}
        <Link href="/" className="flex items-center gap-3 group flex-shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo/logo.jpeg"
            alt="Art of the Chain Logo"
            className="rounded-full object-cover transition-transform group-hover:rotate-12"
            style={{ width: '54px', height: '54px', border: '2.5px solid #EFE3FF' }}
            onError={(e) => { (e.target as HTMLImageElement).src = '/logo/logo.jpeg'; }}
          />
          <div className="flex flex-col leading-tight">
            <span
              style={{
                fontFamily: "'Dancing Script', 'Playfair Display', Georgia, serif",
                fontSize: '28px',
                lineHeight: '1.1',
                letterSpacing: '-0.01em',
                fontWeight: 700,
                color: '#3F2A56',
              }}
            >
              Art of the Chain
            </span>
            <span
              style={{
                fontSize: '9px',
                letterSpacing: '0.18em',
                fontWeight: 600,
                color: '#9B4DE0',
              }}
            >
              Handmade with Love
            </span>
          </div>
        </Link>

        {/* ── CENTER: Nav Links ── */}
        <nav className="hidden md:flex flex-1 justify-center items-center gap-5">
          {navLinks.map(({ label, href }) => {
            const isActive = href === '/shop'
              ? (pathname === '/shop' || pathname === '/products')
              : pathname === href;
            return (
              <Link
                key={label}
                href={href}
                className="relative text-sm font-semibold transition-colors group"
                style={{
                  fontFamily: "'Quicksand', sans-serif",
                  color: isActive ? '#9B4DE0' : '#3F2A56',
                }}
              >
                {label}
                <span
                  className="absolute -bottom-1 left-0 h-0.5 rounded-full transition-all group-hover:w-full"
                  style={{
                    width: isActive ? '100%' : '0%',
                    background: '#9B4DE0',
                  }}
                />
              </Link>
            );
          })}
        </nav>

        {/* ── RIGHT: Icons + CTA ── */}
        <div className="flex items-center gap-3 flex-shrink-0 justify-end">
          {/* Search Link (links to shop page) */}
          <Link
            href="/shop"
            className="hidden sm:flex h-9 w-9 items-center justify-center rounded-full transition-all hover:bg-lavender/50"
            style={{ color: '#3F2A56' }}
            aria-label="Search Products"
          >
            <Search className="h-5 w-5" />
          </Link>

          {/* Cart Icon removed for custom order workflow */}

          {/* Notification Bell Icon */}
          {isAuthenticated && (
            <Link
              href={user?.role === 'admin' ? '/admin/notifications' : '/dashboard?tab=notifications'}
              className="relative h-9 w-9 bg-white rounded-full border flex items-center justify-center cursor-pointer hover:bg-lavender/30 transition-all active:scale-95 shadow-sm"
              style={{ borderColor: '#F3D7FF' }}
              title="Notifications"
            >
              <Bell className="h-4.5 w-4.5 text-[#3F2A56]" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#E978A7] text-white font-extrabold text-[9px] h-4.5 w-4.5 rounded-full flex items-center justify-center animate-bounce">
                  {unreadCount}
                </span>
              )}
            </Link>
          )}

          {/* User Account Dropdown or Login Link */}
          <div className="relative" ref={dropdownRef}>
            {isAuthenticated ? (
              <button
                onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full border transition-all text-sm font-semibold bg-white cursor-pointer"
                style={{ borderColor: '#F3D7FF', color: '#3F2A56' }}
              >
                <User className="h-4 w-4 text-purple-primary" />
                <span className="max-w-[80px] truncate">{user?.name}</span>
                <ChevronDown className={`h-3 w-3 transition-transform duration-200 ${isUserDropdownOpen ? 'rotate-180' : ''}`} />
              </button>
            ) : (
              <Link
                href="/login"
                className="hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-full border text-sm font-semibold transition-all hover:bg-pink-light/30"
                style={{ borderColor: '#F3D7FF', color: '#3F2A56' }}
              >
                <User className="h-4 w-4" />
                Login
              </Link>
            )}

            {/* Dropdown Menu */}
            <AnimatePresence>
              {isUserDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute right-0 mt-2 w-48 rounded-2xl shadow-xl border overflow-hidden bg-white z-50"
                  style={{ borderColor: '#F3D7FF' }}
                >
                  <div className="px-4 py-2.5 bg-white border-b text-xs font-bold text-purple-text" style={{ borderColor: '#EADAF5' }}>
                    Signed in as <span className="text-purple-primary block truncate">{user?.email}</span>
                  </div>
                  <div className="p-1 flex flex-col">
                    {user?.role === 'customer' && (
                      <>
                        <Link
                          href="/dashboard"
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold text-purple-text hover:bg-lavender/40 transition-colors"
                        >
                          <LayoutDashboard className="h-4 w-4 text-purple-primary" />
                          Dashboard
                        </Link>
                        <Link
                          href="/orders"
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold text-purple-text hover:bg-lavender/40 transition-colors"
                        >
                          <ShoppingCart className="h-4 w-4 text-purple-primary" />
                          My Orders
                        </Link>
                        {/* Cart Link removed for custom order workflow */}
                        <Link
                          href="/dashboard#profile"
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold text-purple-text hover:bg-lavender/40 transition-colors"
                        >
                          <User className="h-4 w-4 text-purple-primary" />
                          Profile
                        </Link>
                      </>
                    )}
                    {user?.role === 'admin' && (
                      <Link
                        href="/admin"
                        onClick={() => setIsUserDropdownOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold text-purple-text hover:bg-lavender/40 transition-colors"
                      >
                        <LayoutDashboard className="h-4 w-4 text-pink-accent" />
                        Admin Panel
                      </Link>
                    )}
                    <button
                      onClick={() => {
                        logout();
                        setIsUserDropdownOpen(false);
                      }}
                      className="flex w-full items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold text-red-500 hover:bg-red-50 transition-colors text-left cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Order Custom CTA — desktop only */}
          <Link
            href="/custom-order"
            className="hidden md:inline-flex items-center gap-2 rounded-full text-white text-sm font-bold transition-all hover:opacity-90 hover:scale-105"
            style={{
              background: '#9B4DE0',
              padding: '10px 22px',
              fontFamily: "'Quicksand', sans-serif",
              boxShadow: '0 4px 16px rgba(155,77,224,0.3)',
            }}
          >
            <Heart className="h-4 w-4" style={{ fill: 'white' }} />
            Order Custom
          </Link>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="flex h-10 w-10 items-center justify-center rounded-full md:hidden"
            style={{ border: '1.5px solid #F3D7FF', color: '#3F2A56' }}
            aria-label="Toggle Menu"
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* ── Mobile Drawer ── */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            style={{ borderBottom: '1px solid #EADAF5', background: '#FFFFFF' }}
            className="px-4 py-6 md:hidden"
          >
            <nav className="flex flex-col gap-3 font-semibold" style={{ color: '#3F2A56' }}>
              {navLinks.map(({ label, href }) => {
                const isActive = href === '/shop'
                  ? (pathname === '/shop' || pathname === '/products')
                  : pathname === href;
                return (
                  <Link
                    key={label}
                    href={href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="rounded-xl px-4 py-2.5 transition-colors"
                    style={{
                      color: isActive ? '#9B4DE0' : '#3F2A56',
                      background: isActive ? 'rgba(239,227,255,0.4)' : 'transparent',
                    }}
                  >
                    {label}
                  </Link>
                );
              })}

              <div className="border-t my-2 pt-2" style={{ borderColor: '#F3D7FF' }} />

              {/* Cart Drawer Link removed for custom order workflow */}

              {isAuthenticated ? (
                <>
                  <div className="px-4 py-1.5 text-xs text-purple-text opacity-70">
                    Logged in as: <b>{user?.name}</b>
                  </div>
                  {user?.role === 'customer' && (
                    <>
                      <Link
                        href="/dashboard"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="flex items-center gap-2 rounded-xl px-4 py-2.5 hover:bg-lavender/40"
                      >
                        <LayoutDashboard className="h-5 w-5 text-purple-primary" /> Dashboard
                      </Link>
                      <Link
                        href="/orders"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="flex items-center gap-2 rounded-xl px-4 py-2.5 hover:bg-lavender/40"
                      >
                        <ShoppingCart className="h-5 w-5 text-purple-primary" /> My Orders
                      </Link>
                      {/* Mobile Cart Link removed for custom order workflow */}
                      <Link
                        href="/dashboard#profile"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="flex items-center gap-2 rounded-xl px-4 py-2.5 hover:bg-lavender/40"
                      >
                        <User className="h-5 w-5 text-purple-primary" /> Profile
                      </Link>
                    </>
                  )}
                  {user?.role === 'admin' && (
                    <Link
                      href="/admin"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-4 py-2.5 hover:bg-lavender/40 text-purple-primary"
                    >
                      <LayoutDashboard className="h-5 w-5" /> Admin Panel
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      logout();
                      setIsMobileMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-4 py-2.5 text-red-500 hover:bg-red-50 text-left"
                  >
                    <LogOut className="h-5 w-5" /> Logout
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl py-2.5 font-bold mt-2"
                  style={{ background: '#F5EAF8', color: '#3F2A56' }}
                >
                  <User className="h-4 w-4" />
                  Login
                </Link>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
