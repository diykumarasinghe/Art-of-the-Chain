'use client';

import React from 'react';
import { ClipboardList, Search, MessageSquare, CreditCard, Sparkles, Gift } from 'lucide-react';

export default function HowItWorksSection() {
  const steps = [
    {
      step: 'Step 1',
      title: 'Submit Custom Order',
      desc: 'Fill the detail form with amigurumi preferences and reference photos.',
      icon: ClipboardList,
      bg: '#F5EAF8',
      color: '#9B4DE0',
    },
    {
      step: 'Step 2',
      title: 'Admin Reviews Request',
      desc: 'Our artisans assess the complexity, dimensions, and materials required.',
      icon: Search,
      bg: '#FDEAF3',
      color: '#E978A7',
    },
    {
      step: 'Step 3',
      title: 'Receive Quote',
      desc: 'Get an estimated item price, delivery charge, and timeframe.',
      icon: MessageSquare,
      bg: '#EFE3FF',
      color: '#9B4DE0',
    },
    {
      step: 'Step 4',
      title: 'Confirm & Pay',
      desc: 'Confirm details and complete payment using card or bank receipt upload.',
      icon: CreditCard,
      bg: '#FFF2CC',
      color: '#B7791F',
    },
    {
      step: 'Step 5',
      title: 'We Craft Your Order',
      desc: 'We knit your amigurumi stitch-by-stitch with high-grade milk cotton yarn.',
      icon: Sparkles,
      bg: '#E6FFEF',
      color: '#1F8A5B',
    },
    {
      step: 'Step 6',
      title: 'Delivered With Love',
      desc: 'Your custom creation is gift-wrapped and delivered to your doorstep.',
      icon: Gift,
      bg: '#FDEAF3',
      color: '#E978A7',
    },
  ];

  return (
    <section 
      id="how-it-works" 
      style={{ 
        padding: '64px 24px', 
        background: 'linear-gradient(180deg, #FFFFFF 0%, #F5EAF8 60%, #FFFFFF 100%)' 
      }}
    >
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '44px' }}>
          <span 
            style={{ 
              fontSize: '10px', 
              fontWeight: 800, 
              color: '#E978A7', 
              background: '#FDEAF3', 
              border: '1px solid rgba(233,120,167,0.2)', 
              padding: '6px 14px', 
              borderRadius: '999px',
              letterSpacing: '0.12em',
              textTransform: 'uppercase'
            }}
          >
            Our Workflow
          </span>
          <h2
            style={{
              fontFamily: "'Outfit', 'Playfair Display', serif",
              fontWeight: 800,
              fontSize: '32px',
              color: '#3F2A56',
              marginTop: '12px',
            }}
          >
            How Custom Orders Work
          </h2>
          <p 
            style={{ 
              fontFamily: "'Quicksand', sans-serif", 
              fontSize: '14px', 
              color: 'rgba(63,42,86,0.6)', 
              fontWeight: 600,
              marginTop: '6px',
              maxWidth: '480px',
              margin: '6px auto 0 auto'
            }}
          >
            Stitch by stitch, we turn your unique ideas and reference photos into gorgeous keepsake dolls.
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-6">
          {steps.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-white border rounded-3xl p-5 shadow-xs hover:shadow-md transition-all hover:-translate-y-1 text-center flex flex-col items-center justify-between"
                style={{ 
                  borderColor: '#F3D7FF',
                }}
              >
                <div className="flex flex-col items-center">
                  {/* Step Label */}
                  <span 
                    className="text-[9px] font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded-full mb-3.5"
                    style={{ backgroundColor: item.bg, color: item.color }}
                  >
                    {item.step}
                  </span>
                  
                  {/* Icon */}
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3.5 border"
                    style={{ 
                      backgroundColor: item.bg, 
                      borderColor: '#F3D7FF', 
                      color: item.color 
                    }}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  
                  {/* Title */}
                  <h3 
                    style={{ 
                      fontFamily: "'Outfit', sans-serif", 
                      fontWeight: 700, 
                      fontSize: '13px', 
                      color: '#3F2A56',
                      lineHeight: 1.3,
                      marginBottom: '6px'
                    }}
                  >
                    {item.title}
                  </h3>
                </div>
                
                {/* Description */}
                <p 
                  style={{ 
                    fontFamily: "'Quicksand', sans-serif", 
                    fontSize: '10px', 
                    color: 'rgba(63,42,86,0.55)', 
                    fontWeight: 600,
                    lineHeight: 1.5,
                    marginTop: '4px'
                  }}
                >
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
