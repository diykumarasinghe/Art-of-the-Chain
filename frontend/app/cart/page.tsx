'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingBag, ArrowLeft } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { useAuth } from '@/hooks/useAuth';
import { api } from '@/services/api';
import { getWhatsAppLink, formatWhatsAppOrderMessage } from '@/utils/whatsapp';

// Import modular components
import CartItem from '@/components/payment/cart/CartItem';
import CheckoutForm from '@/components/payment/cart/CheckoutForm';
import EmptyCart from '@/components/payment/cart/EmptyCart';

export default function CartPage() {
  const router = useRouter();
  const { cartItems, cartCount, cartTotal, updateQuantity, removeFromCart, clearCart } = useCart();
  const { user } = useAuth();

  // Form State
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync user details if authenticated
  useEffect(() => {
    if (user) {
      setTimeout(() => {
        setCustomerName(user.name || '');
        setCustomerEmail(user.email || '');
      }, 0);
    }
  }, [user]);

  const handleQtyChange = (productId: string, delta: number, currentQty: number) => {
    updateQuantity(productId, currentQty + delta);
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (cartItems.length === 0) {
      alert('Your basket is empty!');
      return;
    }

    if (!customerName || !customerPhone || !shippingAddress || !customerEmail) {
      alert('Please fill in all required fields.');
      return;
    }

    setIsSubmitting(true);

    try {
      // Create mock order in localStorage
      const orderItems = cartItems.map(item => ({
        productId: item.product.id,
        name: item.product.name,
        price: item.product.price,
        quantity: item.quantity,
        imageUrl: item.product.imageUrl,
        customizationNotes: item.customizationNotes || '',
      }));

      // Call API to create order (which syncs to localStorage)
      await api.createOrder({
        customerName,
        customerEmail,
        customerPhone,
        shippingAddress,
        items: orderItems,
        totalAmount: cartTotal,
      });

      // Track notification badge state for admin in localStorage
      const newOrderNotification = {
        id: `noti-${Date.now()}`,
        type: 'NEW_ORDER',
        title: 'New Order Placed',
        message: `Order for LKR ${cartTotal.toLocaleString()} by ${customerName}`,
        read: false,
        timestamp: new Date().toISOString()
      };
      const existingNotis = localStorage.getItem('aotc_admin_notifications');
      const parsedNotis = existingNotis ? JSON.parse(existingNotis) : [];
      localStorage.setItem('aotc_admin_notifications', JSON.stringify([newOrderNotification, ...parsedNotis]));

      // Generate WhatsApp Message & Open it
      const whatsappMsg = formatWhatsAppOrderMessage({
        customerName,
        customerPhone,
        shippingAddress,
        items: cartItems,
        totalAmount: cartTotal,
      });

      // Clear Cart
      clearCart();

      // Notify User
      alert('Order placed successfully! We will redirect you to your order status tracking page. We will also open a WhatsApp chat to confirm custom details.');
      
      // Open WhatsApp in a new tab
      window.open(getWhatsAppLink(whatsappMsg), '_blank');

      // Redirect to orders page
      router.push('/orders');
    } catch (err) {
      console.error(err);
      alert('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white min-h-screen py-10 px-6">
      <div className="max-w-5xl mx-auto">
        
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link 
            href="/shop" 
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white border border-lilac text-purple-text hover:bg-lavender/20 transition-all hover:scale-105"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="font-display text-3xl font-extrabold text-purple-text flex items-center gap-2">
              <ShoppingBag className="h-8 w-8 text-purple-primary" />
              Your Shopping Basket
            </h1>
            <p className="text-xs text-purple-text/60 font-semibold mt-1">
              Review your lovely handmade items and proceed to checkout details.
            </p>
          </div>
        </div>

        {cartItems.length === 0 ? (
          <EmptyCart />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            {/* Left side: Items List (2 columns) */}
            <div className="lg:col-span-2 flex flex-col gap-4">
              {cartItems.map((item, idx) => (
                <CartItem 
                  key={`${item.product.id}-${idx}`}
                  item={item}
                  onQtyChange={handleQtyChange}
                  onRemove={removeFromCart}
                />
              ))}
            </div>

            {/* Right side: Form & Checkout Summary (1 column) */}
            <div className="flex flex-col gap-6">
              <CheckoutForm 
                customerName={customerName}
                setCustomerName={setCustomerName}
                customerEmail={customerEmail}
                setCustomerEmail={setCustomerEmail}
                customerPhone={customerPhone}
                setCustomerPhone={setCustomerPhone}
                shippingAddress={shippingAddress}
                setShippingAddress={setShippingAddress}
                isSubmitting={isSubmitting}
                onSubmit={handleCheckoutSubmit}
                cartCount={cartCount}
                cartTotal={cartTotal}
              />
            </div>
            
          </div>
        )}

      </div>
    </div>
  );
}
