'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Heart, Upload, Palette, Sparkles, Send, FileText, CheckCircle2, ChevronRight, ChevronLeft, Image as ImageIcon, LogIn } from 'lucide-react';
import { api } from '@/services/api';
import { getWhatsAppLink } from '@/utils/whatsapp';
import { useAuth } from '@/hooks/useAuth';

const SRI_LANKAN_DISTRICTS = [
  'Colombo', 'Gampaha', 'Kalutara', 'Kandy', 'Matale', 'Nuwara Eliya', 
  'Galle', 'Matara', 'Hambantota', 'Jaffna', 'Mannar', 'Vavuniya', 
  'Mullaitivu', 'Kilinochchi', 'Batticaloa', 'Ampara', 'Trincomalee', 
  'Kurunegala', 'Puttalam', 'Anuradhapura', 'Polonnaruwa', 'Badulla', 
  'Moneragala', 'Ratnapura', 'Kegalle'
];

function CustomOrderContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();

  // URL pre-fill parameter
  const initialProductType = searchParams.get('productType') || '';

  // Form step
  const [step, setStep] = useState(1);

  // Form states
  const [dollType, setDollType] = useState(initialProductType);
  const [colors, setColors] = useState('');
  const [accessories, setAccessories] = useState('');
  const [size, setSize] = useState('Medium (~15-20cm)');
  
  const [specialNotes, setSpecialNotes] = useState('');
  const [requestedDate, setRequestedDate] = useState('');
  
  const [referenceImages, setReferenceImages] = useState<string[]>([]);
  
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [address, setAddress] = useState('');
  const [district, setDistrict] = useState('Colombo');
  const [whatsappNumber, setWhatsappNumber] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedOrderId, setSubmittedOrderId] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  // Auth guard: wait a tick to allow AuthContext to hydrate from localStorage
  useEffect(() => {
    const timer = setTimeout(() => {
      setAuthChecked(true);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  // Auto-fill user details from logged-in session
  useEffect(() => {
    if (user) {
      if (user.name) setCustomerName(user.name);
      if (user.email) setCustomerEmail(user.email);
    }
  }, [user]);

  useEffect(() => {
    if (initialProductType) {
      setDollType(initialProductType);
    }
  }, [initialProductType]);

  // Show loading spinner while checking auth status
  if (!authChecked) {
    return (
      <div className="bg-white min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-lilac border-t-purple-primary rounded-full animate-spin mx-auto" />
          <p className="text-xs font-bold text-purple-text/60 uppercase tracking-wider">
            Checking access...
          </p>
        </div>
      </div>
    );
  }

  // 1. Guest User: Soft Pastel Login-Required Screen
  if (!isAuthenticated) {
    return (
      <div 
        className="bg-white min-h-screen py-16 px-6 flex items-center justify-center relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #FFFFFF 0%, #F5EAF8 45%, #EFE3FF 100%)',
        }}
      >
        <div style={{ position: 'absolute', top: '10%', left: '10%', width: '150px', height: '150px', background: 'rgba(253,234,243,0.5)', borderRadius: '50%', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '10%', right: '10%', width: '200px', height: '200px', background: 'rgba(239,227,255,0.4)', borderRadius: '50%', pointerEvents: 'none' }} />

        <div 
          className="w-full max-w-md bg-white/85 border border-lilac rounded-[32px] p-8 shadow-xl relative z-10 text-center"
          style={{
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            borderColor: '#F3D7FF',
          }}
        >
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-lavender/50 border border-lilac mb-4 text-purple-primary shadow-inner">
            <Heart className="h-8 w-8 fill-pink-light text-pink-accent animate-pulse" />
          </div>
          
          <h2 className="font-display text-2xl font-extrabold text-purple-text mb-3">
            Custom Order Request
          </h2>
          
          <p className="text-sm font-semibold text-purple-text/70 mb-8 leading-relaxed">
            Please login to place a custom order.
          </p>

          <div className="flex flex-col gap-3.5">
            <button
              onClick={() => router.push('/login?redirect=/custom-order')}
              className="w-full flex items-center justify-center gap-2 rounded-full py-3.5 px-6 text-sm font-bold text-white transition-all shadow-md active:scale-95 cursor-pointer hover:opacity-95 hover:scale-[1.02]"
              style={{
                background: 'linear-gradient(135deg, #9B4DE0 0%, #E978A7 100%)',
                boxShadow: '0 4px 16px rgba(155,77,224,0.3)',
              }}
            >
              <LogIn className="h-4.5 w-4.5" />
              Login
            </button>
            
            <button
              onClick={() => router.push('/register?redirect=/custom-order')}
              className="w-full flex items-center justify-center gap-2 rounded-full py-3.5 px-6 text-sm font-bold text-purple-primary bg-white border-2 border-lilac hover:bg-lavender/25 transition-all active:scale-95 cursor-pointer hover:scale-[1.02]"
            >
              Create Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2. Admin User: Restricted Screen
  if (user?.role?.toLowerCase() === 'admin') {
    return (
      <div 
        className="bg-white min-h-screen py-16 px-6 flex items-center justify-center relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #FFFFFF 0%, #FDF3F5 45%, #FFF0F2 100%)',
        }}
      >
        <div style={{ position: 'absolute', top: '10%', left: '10%', width: '150px', height: '150px', background: 'rgba(253,234,243,0.3)', borderRadius: '50%', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '10%', right: '10%', width: '200px', height: '200px', background: 'rgba(255,235,238,0.4)', borderRadius: '50%', pointerEvents: 'none' }} />

        <div 
          className="w-full max-w-md bg-white/85 border border-pink-accent/30 rounded-[32px] p-8 shadow-xl relative z-10 text-center"
          style={{
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
          }}
        >
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-pink-light border border-pink-accent/20 mb-4 text-pink-accent shadow-inner">
            <span className="text-2xl">⚠️</span>
          </div>
          
          <h2 className="font-display text-xl font-extrabold text-purple-text mb-3">
            Admin Access Restricted
          </h2>
          
          <p className="text-sm font-semibold text-purple-text/70 mb-8 leading-relaxed">
            Admin accounts cannot place customer orders. Please use a customer account.
          </p>

          <div className="flex flex-col gap-3.5">
            <button
              onClick={() => logout()}
              className="w-full flex items-center justify-center gap-2 rounded-full py-3.5 px-6 text-sm font-bold text-white transition-all shadow-md active:scale-95 cursor-pointer hover:opacity-95 hover:scale-[1.02]"
              style={{
                background: 'linear-gradient(135deg, #E978A7 0%, #F53B75 100%)',
                boxShadow: '0 4px 16px rgba(233,120,167,0.3)',
              }}
            >
              Logout &amp; Switch Account
            </button>
            
            <button
              onClick={() => router.push('/dashboard')}
              className="w-full flex items-center justify-center gap-2 rounded-full py-3.5 px-6 text-sm font-bold text-purple-primary bg-white border-2 border-lilac hover:bg-lavender/25 transition-all active:scale-95 cursor-pointer hover:scale-[1.02]"
            >
              Go to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleMockUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      const names = filesArray.map(f => f.name).slice(0, 3 - referenceImages.length);
      setReferenceImages(prev => [...prev, ...names]);
    }
  };

  const handleRemoveImage = (index: number) => {
    setReferenceImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!dollType) {
      alert('Please specify the doll or product type in Step 1.');
      setStep(1);
      return;
    }
    if (!whatsappNumber || !address || !customerName) {
      alert('Please fill out your contact and delivery details in Step 4.');
      setStep(4);
      return;
    }

    setIsSubmitting(true);

    try {
      const customItemName = `[Custom Request] ${dollType}`;
      
      const newOrder = await api.createOrder({
        customerName,
        customerEmail: customerEmail || 'guest@example.com',
        customerPhone: whatsappNumber,
        shippingAddress: `${address}, ${district}`,
        items: [
          {
            productId: 'p-custom',
            name: customItemName,
            price: 0, 
            quantity: 1,
            imageUrl: '/logo/logo.jpeg',
            customizationNotes: specialNotes || `Doll Type: ${dollType}, Colors: ${colors}, Accessories: ${accessories}`,
          }
        ],
        totalAmount: 0, 
      });

      // Save custom specs directly into the orders mock database
      const detailedFields = {
        status: 'PENDING_REVIEW' as const,
        dollType,
        colors,
        accessories,
        size,
        specialNotes,
        referenceImages,
        requestedDate,
        district,
        whatsappNumber,
      };

      await api.updateOrderDetails(newOrder.id, detailedFields);

      setSubmittedOrderId(newOrder.id);
      setStep(5); // Switch to step 5 success state
    } catch (err) {
      console.error(err);
      alert('Failed to submit custom request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWhatsAppAlert = () => {
    if (!submittedOrderId) return;
    
    // Admin new order alert message
    const message = `Hi Art of the Chain Admin! I have submitted a new Custom Order Request.
Order ID: ${submittedOrderId.toUpperCase()}
- Doll Type: ${dollType}
- Size: ${size}
- Colors: ${colors || 'To be discussed'}
- Accessories: ${accessories || 'None'}
- Special Notes: ${specialNotes || 'None'}
- District: ${district}
- WhatsApp Contact: ${whatsappNumber}`;

    window.open(getWhatsAppLink(message), '_blank');
  };

  // Steps indicators
  const stepLabels = [
    { num: 1, label: 'Details' },
    { num: 2, label: 'Custom' },
    { num: 3, label: 'Reference' },
    { num: 4, label: 'Delivery' },
    { num: 5, label: 'Submit' },
  ];

  return (
    <div className="bg-white min-h-screen py-10 px-6">
      <div className="max-w-3xl mx-auto">
        
        {/* Header */}
        <div className="text-center max-w-xl mx-auto mb-10">
          <div className="inline-flex items-center gap-1 bg-pink-light border border-pink-accent/25 px-4 py-1.5 rounded-full text-xs font-bold text-pink-accent mb-3">
            <Heart className="h-3.5 w-3.5 fill-pink-accent" />
            Custom Crochet Request
          </div>
          <h1 className="font-display text-3xl font-extrabold text-purple-text">
            Bespoke Crochet Creation Form
          </h1>
          <p className="text-xs font-semibold text-purple-text/60 mt-1">
            Let our crochet artisans stitch your unique dreams. Follow this step wizard to place a review request.
          </p>
        </div>

        {/* Wizard Step Indicators */}
        {step < 5 && (
          <div className="mb-10 px-4">
            <div className="flex items-center justify-between relative">
              {/* Background bar */}
              <div className="absolute left-[5%] right-[5%] top-1/2 h-0.5 bg-lilac/30 -translate-y-1/2 z-0" />
              
              {stepLabels.slice(0, 4).map((item) => (
                <div 
                  key={item.num} 
                  className="flex flex-col items-center z-10 relative cursor-pointer"
                  onClick={() => {
                    if (item.num < step) setStep(item.num);
                  }}
                >
                  <div 
                    className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs border-2 transition-all ${
                      step === item.num
                        ? 'bg-purple-primary border-purple-primary text-white scale-110 shadow-md'
                        : step > item.num
                        ? 'bg-[#E6FFEF] border-emerald-500 text-emerald-600'
                        : 'bg-white border-lilac text-purple-text/40'
                    }`}
                  >
                    {step > item.num ? '✓' : item.num}
                  </div>
                  <span className="text-[10px] font-bold text-purple-text/60 mt-1.5">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Form Card */}
        <div 
          className="bg-white border rounded-[32px] p-6 md:p-8 shadow-sm"
          style={{ borderColor: '#F3D7FF' }}
        >
          {step === 1 && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 border-b pb-3 mb-1" style={{ borderColor: '#F3D7FF' }}>
                <Palette className="h-5 w-5 text-purple-primary" />
                <h3 className="font-display text-sm font-extrabold text-purple-text uppercase tracking-wider">Step 1: Product Specifications</h3>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-purple-text/60 uppercase tracking-wider mb-1.5">Doll or Product Type *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g. Graduation Doll, Doctor figure, Keychain pair, Sunflower frame" 
                    value={dollType} 
                    onChange={e => setDollType(e.target.value)}
                    className="w-full rounded-xl border border-lilac bg-white p-3.5 text-xs text-purple-text font-medium outline-none focus:border-purple-primary/45 transition-colors"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-purple-text/60 uppercase tracking-wider mb-1.5">Preferred Colors</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Navy blue cap & gown, Lilac hair clip" 
                      value={colors} 
                      onChange={e => setColors(e.target.value)}
                      className="w-full rounded-xl border border-lilac bg-white p-3.5 text-xs text-purple-text font-medium outline-none focus:border-purple-primary/45 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-purple-text/60 uppercase tracking-wider mb-1.5">Accessories Needed</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Miniature stethoscope, degree scroll, tiny sash" 
                      value={accessories} 
                      onChange={e => setAccessories(e.target.value)}
                      className="w-full rounded-xl border border-lilac bg-white p-3.5 text-xs text-purple-text font-medium outline-none focus:border-purple-primary/45 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-purple-text/60 uppercase tracking-wider mb-1.5">Size Dimension</label>
                  <select 
                    value={size} 
                    onChange={e => setSize(e.target.value)}
                    className="w-full rounded-xl border border-lilac bg-white p-3.5 text-xs text-purple-text font-bold outline-none cursor-pointer"
                  >
                    <option value="Mini Keychain (~5-10cm)">Mini Keychain (~5-10cm)</option>
                    <option value="Medium (~15-20cm)">Medium Size (~15-20cm)</option>
                    <option value="Large (~25-30cm)">Large Size (~25-30cm)</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t" style={{ borderColor: '#F3D7FF' }}>
                <button
                  type="button"
                  onClick={() => {
                    if (!dollType) {
                      alert('Please enter a Doll or Product Type');
                      return;
                    }
                    setStep(2);
                  }}
                  className="flex items-center gap-1.5 bg-purple-primary text-white text-xs font-bold px-6 py-3 rounded-full hover:opacity-90 active:scale-95 transition-all shadow-sm cursor-pointer"
                >
                  Next Step
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 border-b pb-3 mb-1" style={{ borderColor: '#F3D7FF' }}>
                <Sparkles className="h-5 w-5 text-purple-primary" />
                <h3 className="font-display text-sm font-extrabold text-purple-text uppercase tracking-wider">Step 2: Custom Preferences</h3>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-purple-text/60 uppercase tracking-wider mb-1.5">Special Requests &amp; Notes</label>
                  <textarea 
                    placeholder="Describe hairstyle, outfit pattern, pose details, or any special specifications..."
                    rows={4} 
                    value={specialNotes} 
                    onChange={e => setSpecialNotes(e.target.value)}
                    className="w-full rounded-xl border border-lilac bg-white p-3.5 text-xs text-purple-text font-medium outline-none focus:border-purple-primary/45 transition-colors resize-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-purple-text/60 uppercase tracking-wider mb-1.5">Preferred Delivery Date</label>
                  <input 
                    type="date" 
                    value={requestedDate} 
                    onChange={e => setRequestedDate(e.target.value)}
                    className="w-full rounded-xl border border-lilac bg-white p-3.5 text-xs text-purple-text font-medium outline-none focus:border-purple-primary/45 transition-colors"
                  />
                </div>
              </div>

              <div className="flex justify-between pt-4 border-t" style={{ borderColor: '#F3D7FF' }}>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="flex items-center gap-1.5 bg-white border border-lilac text-purple-text text-xs font-bold px-6 py-3 rounded-full hover:bg-lavender/30 transition-all cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="flex items-center gap-1.5 bg-purple-primary text-white text-xs font-bold px-6 py-3 rounded-full hover:opacity-90 active:scale-95 transition-all shadow-sm cursor-pointer"
                >
                  Next Step
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 border-b pb-3 mb-1" style={{ borderColor: '#F3D7FF' }}>
                <Upload className="h-5 w-5 text-purple-primary" />
                <h3 className="font-display text-sm font-extrabold text-purple-text uppercase tracking-wider">Step 3: Reference Images</h3>
              </div>

              <div className="space-y-4">
                <p className="text-[11px] text-purple-text/50 font-semibold leading-relaxed">
                  Attach reference images (up to 3 files) to help us capture hair, clothing patterns, sash details, or uniform badges accurately.
                </p>

                <div className="flex items-center gap-4">
                  <label className="flex flex-col items-center justify-center w-40 h-28 border border-dashed border-lilac rounded-2xl bg-white cursor-pointer hover:bg-lavender/10 transition-colors">
                    <Upload className="h-6 w-6 text-purple-primary mb-1.5" />
                    <span className="text-[10px] font-bold text-purple-text">Add reference image</span>
                    <span className="text-[8px] font-semibold text-purple-text/45 mt-0.5">(Max 3 files)</span>
                    <input 
                      type="file" 
                      onChange={handleMockUpload} 
                      className="hidden" 
                      accept="image/*" 
                      multiple 
                      disabled={referenceImages.length >= 3}
                    />
                  </label>

                  <div className="flex-1 flex flex-col gap-2">
                    {referenceImages.map((img, idx) => (
                      <div key={idx} className="flex items-center justify-between bg-pink-light/35 border border-pink-accent/20 px-4 py-2 rounded-2xl">
                        <div className="flex items-center gap-2 min-w-0">
                          <ImageIcon className="h-4 w-4 text-pink-accent flex-shrink-0" />
                          <div className="text-[10px] font-bold text-purple-text truncate max-w-[150px]">{img}</div>
                        </div>
                        <button 
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          className="text-[10px] font-bold text-red-500 hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                    {referenceImages.length === 0 && (
                      <div className="text-[10px] text-purple-text/40 font-semibold italic">No reference files selected yet.</div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex justify-between pt-4 border-t" style={{ borderColor: '#F3D7FF' }}>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="flex items-center gap-1.5 bg-white border border-lilac text-purple-text text-xs font-bold px-6 py-3 rounded-full hover:bg-lavender/30 transition-all cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="flex items-center gap-1.5 bg-purple-primary text-white text-xs font-bold px-6 py-3 rounded-full hover:opacity-90 active:scale-95 transition-all shadow-sm cursor-pointer"
                >
                  Next Step
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 border-b pb-3 mb-1" style={{ borderColor: '#F3D7FF' }}>
                <FileText className="h-5 w-5 text-purple-primary" />
                <h3 className="font-display text-sm font-extrabold text-purple-text uppercase tracking-wider">Step 4: Contact &amp; Delivery Details</h3>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-purple-text/60 uppercase tracking-wider mb-1.5">Your Name *</label>
                    <input 
                      type="text" 
                      required 
                      placeholder="Jane Doe" 
                      value={customerName} 
                      onChange={e => setCustomerName(e.target.value)}
                      className="w-full rounded-xl border border-lilac bg-white p-3.5 text-xs text-purple-text font-medium outline-none focus:border-purple-primary/45 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-purple-text/60 uppercase tracking-wider mb-1.5">Email Address</label>
                    <input 
                      type="email" 
                      placeholder="jane@example.com" 
                      value={customerEmail} 
                      onChange={e => setCustomerEmail(e.target.value)}
                      className="w-full rounded-xl border border-lilac bg-white p-3.5 text-xs text-purple-text font-medium outline-none focus:border-purple-primary/45 transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-purple-text/60 uppercase tracking-wider mb-1.5">WhatsApp Contact *</label>
                    <input 
                      type="tel" 
                      required 
                      placeholder="+94 76 727 0603" 
                      value={whatsappNumber} 
                      onChange={e => setWhatsappNumber(e.target.value)}
                      className="w-full rounded-xl border border-lilac bg-white p-3.5 text-xs text-purple-text font-medium outline-none focus:border-purple-primary/45 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-purple-text/60 uppercase tracking-wider mb-1.5">District *</label>
                    <select 
                      value={district} 
                      onChange={e => setDistrict(e.target.value)}
                      className="w-full rounded-xl border border-lilac bg-white p-3.5 text-xs text-purple-text font-bold outline-none cursor-pointer"
                    >
                      {SRI_LANKAN_DISTRICTS.map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-purple-text/60 uppercase tracking-wider mb-1.5">Delivery Address *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="No. 12, Main Street, Area" 
                    value={address} 
                    onChange={e => setAddress(e.target.value)}
                    className="w-full rounded-xl border border-lilac bg-white p-3.5 text-xs text-purple-text font-medium outline-none focus:border-purple-primary/45 transition-colors"
                  />
                </div>
              </div>

              {/* Review block summary shown in step 4 before submit button */}
              <div className="bg-cream/20 border border-dashed border-lilac rounded-2xl p-4.5 space-y-2 mt-2">
                <h4 className="text-[10px] font-extrabold uppercase text-purple-primary tracking-wider">Order Verification Review</h4>
                <div className="text-[11px] text-purple-text/80 font-semibold grid grid-cols-2 gap-2">
                  <div><b>Product:</b> {dollType}</div>
                  <div><b>Size:</b> {size}</div>
                  <div><b>Colors:</b> {colors || 'To be discussed'}</div>
                  <div><b>District:</b> {district}</div>
                  <div><b>WhatsApp:</b> {whatsappNumber}</div>
                  <div><b>Date Wanted:</b> {requestedDate || 'Flexible'}</div>
                </div>
              </div>

              <div className="flex justify-between pt-4 border-t" style={{ borderColor: '#F3D7FF' }}>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="flex items-center gap-1.5 bg-white border border-lilac text-purple-text text-xs font-bold px-6 py-3 rounded-full hover:bg-lavender/30 transition-all cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="flex items-center gap-2 bg-purple-primary text-white text-xs font-bold px-8 py-3.5 rounded-full hover:opacity-90 active:scale-95 transition-all shadow-md cursor-pointer disabled:opacity-50"
                  style={{
                    background: 'linear-gradient(135deg, #9B4DE0 0%, #E978A7 100%)',
                    boxShadow: '0 4px 16px rgba(155,77,224,0.3)',
                  }}
                >
                  <Send className="h-4 w-4" />
                  {isSubmitting ? 'Submitting Details...' : 'Submit Custom Request'}
                </button>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="text-center py-8 space-y-6">
              <div className="w-16 h-16 bg-[#E6FFEF] border border-emerald-300 text-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="h-10 w-10" />
              </div>
              
              <div className="space-y-2.5 max-w-md mx-auto">
                <h3 className="font-display text-xl font-extrabold text-purple-text">
                  Request Placed!
                </h3>
                <p className="text-xs text-purple-text/70 leading-relaxed font-semibold">
                  Your order has been submitted successfully and is awaiting admin review.
                </p>
                <p className="text-[10px] text-purple-text/50 font-semibold leading-relaxed">
                  We will review the dimensions, colors, and attachments, and calculate a quote for you. You can check the dashboard to follow status updates.
                </p>
              </div>

              <div className="bg-[#F5EAF8]/50 border border-lilac/35 rounded-2xl p-4.5 max-w-sm mx-auto text-left text-[11px] font-semibold text-purple-text space-y-2">
                <div className="text-[9px] font-extrabold text-purple-primary uppercase tracking-wider">Submitted Order Details</div>
                <div><b>Order Ref ID:</b> {submittedOrderId?.toUpperCase()}</div>
                <div><b>Item Type:</b> {dollType}</div>
                <div><b>Status:</b> <span className="text-purple-primary font-bold">AWAITING ADMIN REVIEW</span></div>
              </div>

              <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto">
                <button
                  type="button"
                  onClick={handleWhatsAppAlert}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-6 py-3.5 bg-[#25D366] text-white text-xs font-bold rounded-full shadow-md hover:opacity-95 transition-all cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  Notify Admin via WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => router.push('/dashboard')}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-6 py-3.5 bg-white border border-lilac text-purple-text text-xs font-bold rounded-full hover:bg-lavender/35 transition-all cursor-pointer"
                >
                  Go to My Dashboard
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default function CustomOrderPage() {
  return (
    <Suspense fallback={
      <div className="bg-white min-h-screen flex items-center justify-center">
        <div className="text-center font-bold text-purple-text">Loading Custom Order Form...</div>
      </div>
    }>
      <CustomOrderContent />
    </Suspense>
  );
}
