'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User, Lock, Mail, ArrowRight, Heart } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { api } from '@/services/api';

export default function RegisterPage() {
  const router = useRouter();
  const { loginAsCustomer } = useAuth();
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password || !confirmPassword) {
      alert('Please fill in all fields.');
      return;
    }
    if (password !== confirmPassword) {
      alert('Passwords do not match.');
      return;
    }

    try {
      await api.register({
        name,
        email,
        password,
        phone: '0767270603',
        whatsappNumber: 'whatsapp:+94767270603',
        role: 'USER',
      });
      alert(`Registration successful! Logged in as ${name}. Redirecting to dashboard...`);
      router.push('/dashboard');
    } catch (err: any) {
      alert(err.message || 'Registration failed.');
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
      <div style={{ position: 'absolute', top: '15%', left: '5%', width: '120px', height: '120px', background: 'rgba(253,234,243,0.5)', borderRadius: '50%', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '15%', right: '5%', width: '180px', height: '180px', background: 'rgba(239,227,255,0.4)', borderRadius: '50%', pointerEvents: 'none' }} />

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
            Join Art of the Chain
          </h1>
          <p className="text-[11px] font-bold text-purple-text/60 mt-1 uppercase tracking-wider">
            Create an account to track custom orders
          </p>
        </div>

        {/* Register Form */}
        <form onSubmit={handleRegister} className="space-y-4">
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
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-purple-text/40" />
              <input 
                type="email" required placeholder="jane@example.com" value={email} onChange={e => setEmail(e.target.value)}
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

          <div>
            <label className="block text-[10px] font-bold text-purple-text/60 uppercase tracking-wider mb-1">Confirm Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-purple-text/40" />
              <input 
                type="password" required placeholder="••••••••" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-lilac bg-white text-xs text-purple-text font-semibold outline-none focus:border-purple-primary/45 transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-white text-xs font-bold transition-all shadow-md hover:opacity-90 active:scale-95 cursor-pointer"
            style={{
              background: 'linear-gradient(135deg, #9B4DE0 0%, #E978A7 100%)',
              boxShadow: '0 4px 12px rgba(155,77,224,0.25)',
            }}
          >
            Create Account
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        {/* Footer info */}
        <div className="text-center text-[10px] text-purple-text/60 mt-6 font-semibold border-t pt-4 border-lilac/60">
          Already have an account?{' '}
          <Link href="/login" className="text-purple-primary font-bold hover:underline">
            Login here
          </Link>
        </div>

      </div>
    </div>
  );
}
