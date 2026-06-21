'use client';

import React from 'react';
import Link from 'next/link';
import { Heart, Sparkles, Award } from 'lucide-react';

export default function AboutPage() {
  const values = [
    {
      icon: Heart,
      title: 'Stitched with Love',
      desc: 'Each stitch is crafted with extreme care, ensuring that every doll or bouquet holds a unique heartbeat and carries genuine emotion.',
      bg: '#F5EAF8',
      color: '#E978A7',
    },
    {
      icon: Sparkles,
      title: 'Premium Milk Cotton',
      desc: 'We use only top-tier, anti-pilling milk cotton yarn, ensuring a soft, hypoallergenic feel that stands the test of time.',
      bg: '#EFE3FF',
      color: '#9B4DE0',
    },
    {
      icon: Award,
      title: 'Highly Customizable',
      desc: 'From sashes and hairstyles to specific attire recreations, we tailor our dolls to match your achievement or relationship perfectly.',
      bg: '#EFE3FF',
      color: '#9B4DE0',
    },
  ];

  return (
    <div className="bg-white min-h-screen py-10 px-6">
      <div className="max-w-4xl mx-auto">
        
        {/* Page Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-[10px] font-bold text-purple-primary bg-lavender/50 border border-lilac/30 px-4 py-1.5 rounded-full uppercase tracking-wider">
            Our Story
          </span>
          <h1 className="font-display text-3xl md:text-4xl font-extrabold text-purple-text mt-3">
            About Art of the Chain
          </h1>
          <p className="text-xs md:text-sm font-semibold text-purple-text/60 mt-2">
            Bringing custom, everlasting handcrafted warmth from Sri Lanka straight to your arms.
          </p>
        </div>

        {/* Brand Story Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center mb-16">
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-purple-text">
              The Journey of a Thousand Stitches
            </h2>
            <p className="text-xs md:text-sm text-purple-text/75 leading-relaxed font-semibold">
              Art of the Chain was born out of a simple passion: turning high-quality yarn into meaningful keepsakes. What started as key tags and minor floral stems has grown into a premium catalog of custom graduation dolls, wedding portrait shadow boxes, and bespoke profession figures.
            </p>
            <p className="text-xs md:text-sm text-purple-text/75 leading-relaxed font-semibold">
              We believe that in a fast-paced world, handmade gifts hold a special place. When you purchase a piece from us, you aren&apos;t just buying yarn — you are gifting a piece of deliberate, meticulous craft that lasts forever.
            </p>
          </div>
          <div className="relative h-80 rounded-3xl overflow-hidden border border-lilac shadow-md bg-lavender/30">
            <img 
              src="/products/Family-dolls.jpeg" 
              alt="Crafting Family Dolls" 
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* Process Section */}
        <div 
          className="bg-white border rounded-3xl p-6 md:p-8 shadow-sm mb-16"
          style={{ borderColor: '#F3D7FF' }}
        >
          <h2 className="font-display text-xl font-bold text-purple-text mb-6 text-center">
            How We Create Everlasting Smiles
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: '1. Designing',
                desc: 'We review your photos, academic colors, sashes, hair lengths, and accessory notes to map out the visual details.',
              },
              {
                step: '2. Knitting',
                desc: 'Our artisans meticulously knit every round using specialized amigurumi techniques and soft milk cotton.',
              },
              {
                step: '3. Starch & Pack',
                desc: 'We shape and steam each item, set them in premium transparent boxes, add a handwritten card, and ship securely.',
              },
            ].map((proc, idx) => (
              <div key={idx} className="space-y-2 border-l-2 pl-4" style={{ borderColor: '#F3D7FF' }}>
                <h3 className="font-display text-sm font-extrabold text-purple-primary">{proc.step}</h3>
                <p className="text-xs text-purple-text/70 leading-relaxed font-medium">{proc.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Why Choose Us Cards */}
        <div className="mb-16">
          <h2 className="font-display text-2xl font-bold text-purple-text text-center mb-8">
            Why Choose Us
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {values.map((val, idx) => {
              const Icon = val.icon;
              return (
                <div 
                  key={idx} 
                  className="bg-white border rounded-3xl p-6 shadow-sm flex flex-col items-center text-center"
                  style={{ borderColor: '#F3D7FF' }}
                >
                  <div 
                    className="w-12 h-12 rounded-full flex items-center justify-center mb-4 border"
                    style={{ backgroundColor: val.bg, borderColor: '#F3D7FF', color: val.color }}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-display text-sm font-extrabold text-purple-text mb-2">{val.title}</h3>
                  <p className="text-xs text-purple-text/60 leading-relaxed font-medium">{val.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center bg-pink-light/30 border border-lilac/30 rounded-3xl p-8 max-w-xl mx-auto shadow-sm">
          <h3 className="font-display text-lg font-extrabold text-purple-text mb-3">
            Ready to start a custom creation?
          </h3>
          <p className="text-xs text-purple-text/65 mb-6 font-semibold max-w-sm mx-auto leading-normal">
            Whether it&apos;s for a graduating couple, a doctor, or an anniversary, let us craft it with love.
          </p>
          <div className="flex gap-4 justify-center">
            <Link 
              href="/shop"
              className="px-6 py-2.5 rounded-full border border-lilac text-xs font-bold text-purple-text bg-white hover:bg-lavender/20"
            >
              Browse Shop
            </Link>
            <Link 
              href="/custom-order"
              className="px-6 py-2.5 rounded-full text-white text-xs font-bold bg-purple-primary shadow-sm hover:opacity-90"
            >
              Order Custom
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
