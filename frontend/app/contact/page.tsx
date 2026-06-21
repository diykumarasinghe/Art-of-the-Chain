'use client';

import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, MessageSquare } from 'lucide-react';

const TikTokIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.17-2.86-.74-3.94-1.72-.49-.44-.9-1-1.2-1.61-.04 2.44-.04 4.88-.03 7.32-.03 1.54-.42 3.14-1.35 4.4-1.34 1.88-3.71 2.78-5.96 2.5-2.22-.18-4.27-1.57-5.18-3.62-.97-2.11-.69-4.73.74-6.57 1.34-1.75 3.69-2.58 5.85-2.14v4.14c-1.12-.3-2.34-.04-3.23.7-.84.69-1.22 1.81-1.04 2.87.16.99.91 1.84 1.87 2.12.98.3 2.08.08 2.84-.63.63-.58.97-1.42.97-2.27V.02z" />
  </svg>
);

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert(`Thank you ${formData.name}! Your message has been sent successfully. We will get back to you soon.`);
    setFormData({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="bg-white min-h-screen py-10 px-6">
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-[10px] font-bold text-pink-accent bg-pink-light border border-pink-accent/20 px-4 py-1.5 rounded-full uppercase tracking-wider">
            Get In Touch
          </span>
          <h1 className="font-display text-3xl md:text-4xl font-extrabold text-purple-text mt-3">
            Contact Art of the Chain
          </h1>
          <p className="text-xs md:text-sm font-semibold text-purple-text/60 mt-2">
            Have questions about custom order details, sashes, bouquets, or custom hair colors? Drop us a line.
          </p>
        </div>

        {/* Contact Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          {/* Left Column: Direct Contact Info */}
          <div
            className="bg-white border rounded-3xl p-6 md:p-8 shadow-sm"
            style={{ borderColor: '#F3D7FF' }}
          >
            <h3 className="font-display text-lg font-bold text-purple-text mb-6">Connect Directly</h3>

            <div className="flex flex-col gap-6 mb-8">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-lavender flex items-center justify-center text-purple-primary flex-shrink-0 border border-lilac/30">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-[10px] font-bold text-purple-text/50 uppercase tracking-wider">Phone / WhatsApp</div>
                  <div className="text-sm font-bold text-purple-text mt-0.5">+94 76 727 0603</div>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-pink-light flex items-center justify-center text-pink-accent flex-shrink-0 border border-pink-accent/25">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-[10px] font-bold text-purple-text/50 uppercase tracking-wider">Email Address</div>
                  <div className="text-sm font-bold text-purple-text mt-0.5">artofthechain@gmail.com</div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-lavender flex items-center justify-center text-purple-primary flex-shrink-0 border border-lilac/30">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-[10px] font-bold text-purple-text/50 uppercase tracking-wider">Location</div>
                  <div className="text-sm font-bold text-purple-text mt-0.5">Colombo, Sri Lanka</div>
                </div>
              </div>
            </div>

            {/* Social Links */}
            <div className="border-t pt-6" style={{ borderColor: '#F3D7FF' }}>
              <div className="text-[10px] font-bold text-purple-text/50 uppercase tracking-wider mb-4">Follow Our Progress</div>
              <div className="flex flex-wrap gap-2.5">
                {[
                  { icon: <MessageSquare className="h-3.5 w-3.5 text-[#25D366]" />, label: 'WhatsApp', href: 'https://wa.me/94767270603' },
                  { icon: <span className="text-sm">📷</span>, label: 'Instagram', href: 'https://instagram.com' },
                  { icon: <span className="text-sm font-bold text-[#1877F2]">f</span>, label: 'Facebook', href: 'https://facebook.com' },
                  { icon: <TikTokIcon className="h-3.5 w-3.5 text-purple-text" />, label: 'TikTok', href: 'https://tiktok.com' },
                ].map(({ icon, label, href }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 border border-lilac rounded-2xl bg-white px-3.5 py-1.5 text-xs font-bold text-purple-text hover:bg-lavender/35 transition-colors"
                  >
                    {icon}
                    {label}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <form
            onSubmit={handleSubmit}
            className="bg-white border rounded-3xl p-6 md:p-8 shadow-sm flex flex-col gap-4"
            style={{ borderColor: '#F3D7FF' }}
          >
            <h3 className="font-display text-lg font-bold text-purple-text mb-2">Send a Message</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-purple-text/60 uppercase tracking-wider mb-1">Your Name</label>
                <input 
                  type="text" name="name" required value={formData.name} onChange={handleChange} placeholder="Jane Doe" 
                  className="w-full rounded-xl border border-lilac bg-white p-3 text-xs text-purple-text font-medium outline-none focus:border-purple-primary/45 transition-colors"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-purple-text/60 uppercase tracking-wider mb-1">Email Address</label>
                <input 
                  type="email" name="email" required value={formData.email} onChange={handleChange} placeholder="jane@example.com" 
                  className="w-full rounded-xl border border-lilac bg-white p-3 text-xs text-purple-text font-medium outline-none focus:border-purple-primary/45 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-purple-text/60 uppercase tracking-wider mb-1">Subject</label>
              <input 
                type="text" name="subject" required value={formData.subject} onChange={handleChange} placeholder="Custom Inquiry / Wedding Frame" 
                className="w-full rounded-xl border border-lilac bg-white p-3 text-xs text-purple-text font-medium outline-none focus:border-purple-primary/45 transition-colors"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-purple-text/60 uppercase tracking-wider mb-1">Message Description</label>
              <textarea 
                name="message" required rows={4} value={formData.message} onChange={handleChange} placeholder="What custom request or questions do you have..." 
                className="w-full rounded-xl border border-lilac bg-white p-3 text-xs text-purple-text font-medium outline-none focus:border-purple-primary/45 transition-colors resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-full text-white font-bold text-sm transition-all shadow-md active:scale-95 hover:opacity-90 cursor-pointer"
              style={{
                background: '#9B4DE0',
                boxShadow: '0 4px 16px rgba(155,77,224,0.3)',
              }}
            >
              <Send className="h-4 w-4" />
              Send Message
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
