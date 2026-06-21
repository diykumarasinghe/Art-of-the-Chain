'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { User, Lock, ArrowRight, ShieldCheck, Heart } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { loginAsCustomer, loginAsAdmin } = useAuth();
  const redirectTo = searchParams.get('redirect') || '/dashboard';
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [roleMode, setRoleMode] = useState<'customer' | 'admin'>('customer');

  const handleFormLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (roleMode === 'admin') {
      try {
        await loginAsAdmin(email, password);
        alert('Logged in as Admin successfully! Redirecting...');
        router.push('/admin');
      } catch (err: any) {
        alert(err.message || 'Admin login failed. Check credentials.');
      }
    } else {
      if (!name || !email) {
        alert('Please fill in name and email.');
        return;
      }
      try {
        await loginAsCustomer(name, email);
        alert(`Logged in as ${name} successfully! Redirecting...`);
        router.push(redirectTo);
      } catch (err: any) {
        alert(err.message || 'Customer login failed.');
      }
    }
  };

  const handleQuickCustomer = async () => {
    try {
      await loginAsCustomer('Jane Doe', 'jane@example.com');
      alert('Logged in as demo customer Jane Doe! Redirecting...');
      router.push(redirectTo);
    } catch (err: any) {
      alert(err.message || 'Quick login as customer failed.');
    }
  };

  const handleQuickAdmin = async () => {
    try {
      await loginAsAdmin('admin@artofthechain.com', 'password123');
      alert('Logged in as admin Owner!');
      router.push('/admin');
    } catch (err: any) {
      alert(err.message || 'Quick login as admin failed.');
    }
  };

  return (
    <div 
      className="bg-white min-h-screen py-16 px-6 flex items-center justify-center relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #FFFFFF 0%, #F5EAF8 45%, #EFE3FF 100%)',
      }}
    >
      {/* Background Decor */}
      <div style={{ position: 'absolute', top: '10%', left: '10%', width: '150px', height: '150px', background: 'rgba(253,234,243,0.5)', borderRadius: '50%', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '10%', right: '10%', width: '200px', height: '200px', background: 'rgba(239,227,255,0.4)', borderRadius: '50%', pointerEvents: 'none' }} />

      <div 
        className="w-full max-w-md bg-white/80 border border-lilac rounded-3xl p-6 md:p-8 shadow-xl relative z-10"
        style={{
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
        }}
      >
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-lavender border border-lilac mb-3 text-purple-primary">
            <Heart className="h-6 w-6 fill-pink-light text-pink-accent" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-purple-text">
            Welcome to Art of the Chain
          </h1>
          <p className="text-[11px] font-bold text-purple-text/60 mt-1 uppercase tracking-wider">
            Access your crochet dashboard
          </p>
        </div>

        {/* Role toggle */}
        <div className="flex bg-white border border-lilac/50 rounded-xl p-1 mb-6">
          <button
            onClick={() => setRoleMode('customer')}
            className={`flex-1 text-center py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${roleMode === 'customer' ? 'bg-white text-purple-primary shadow-sm' : 'text-purple-text/60'}`}
          >
            Customer Access
          </button>
          <button
            onClick={() => setRoleMode('admin')}
            className={`flex-1 text-center py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${roleMode === 'admin' ? 'bg-white text-purple-primary shadow-sm' : 'text-purple-text/60'}`}
          >
            Admin Access
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleFormLogin} className="space-y-4">
          {roleMode === 'customer' ? (
            <>
              <div>
                <label className="block text-[10px] font-bold text-purple-text/60 uppercase tracking-wider mb-1">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-purple-text/40" />
                  <input 
                    type="text" required placeholder="Jane Doe" value={name} onChange={e => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-lilac bg-white text-xs text-purple-text font-semibold outline-none focus:border-purple-primary/45 transition-colors"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-purple-text/60 uppercase tracking-wider mb-1">Email Address</label>
                <input 
                  type="email" required placeholder="jane@example.com" value={email} onChange={e => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-lilac bg-white text-xs text-purple-text font-semibold outline-none focus:border-purple-primary/45 transition-colors"
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-[10px] font-bold text-purple-text/60 uppercase tracking-wider mb-1">Admin Email</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-purple-text/40" />
                  <input 
                    type="email" required placeholder="admin@artofthechain.com" value={email} onChange={e => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-lilac bg-white text-xs text-purple-text font-semibold outline-none focus:border-purple-primary/45 transition-colors"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-purple-text/60 uppercase tracking-wider mb-1">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-purple-text/40" />
                  <input 
                    type="password" required placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-lilac bg-white text-xs text-purple-text font-semibold outline-none focus:border-purple-primary/45 transition-colors"
                  />
                </div>
              </div>
            </>
          )}

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-white text-xs font-bold transition-all shadow-md hover:opacity-90 active:scale-95 cursor-pointer"
            style={{
              background: '#9B4DE0',
              boxShadow: '0 4px 12px rgba(155,77,224,0.25)',
            }}
          >
            Login Access
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        {/* Demo Fast Login helpers */}
        <div className="mt-6 border-t pt-5 border-lilac/60">
          <div className="text-[10px] font-bold text-purple-text/50 uppercase tracking-wider text-center mb-3">
            Quick Testing Shortcuts
          </div>
          <div className="flex flex-col gap-2">
            <button
              onClick={handleQuickCustomer}
              className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-lilac text-xs font-bold text-purple-text hover:bg-lavender/30 transition-colors bg-white cursor-pointer"
            >
              <User className="h-3.5 w-3.5 text-purple-primary" />
              Demo Login as Customer (Jane)
            </button>
            <button
              onClick={handleQuickAdmin}
              className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-lilac text-xs font-bold text-purple-text hover:bg-lavender/30 transition-colors bg-white cursor-pointer"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-pink-accent" />
              Demo Login as Admin (Owner)
            </button>
          </div>
        </div>

        {/* Footer info */}
        <div className="text-center text-[10px] text-purple-text/60 mt-6 font-semibold">
          Don&apos;t have an account?{' '}
          <Link href="/register" className="text-pink-accent font-bold hover:underline">
            Register here
          </Link>
        </div>

      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="bg-white min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-lilac border-t-purple-primary rounded-full animate-spin" />
      </div>
    }>
      <LoginContent />
    </Suspense>
  );
}
