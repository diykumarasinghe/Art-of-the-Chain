'use client';

import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, MessageCircle } from 'lucide-react';

const TikTokIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.17-2.86-.74-3.94-1.72-.49-.44-.9-1-1.2-1.61-.04 2.44-.04 4.88-.03 7.32-.03 1.54-.42 3.14-1.35 4.4-1.34 1.88-3.71 2.78-5.96 2.5-2.22-.18-4.27-1.57-5.18-3.62-.97-2.11-.69-4.73.74-6.57 1.34-1.75 3.69-2.58 5.85-2.14v4.14c-1.12-.3-2.34-.04-3.23.7-.84.69-1.22 1.81-1.04 2.87.16.99.91 1.84 1.87 2.12.98.3 2.08.08 2.84-.63.63-.58.97-1.42.97-2.27V.02z" />
  </svg>
);

export default function ContactSection() {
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
    alert(`Thank you ${formData.name}! Your message has been sent successfully. We'll get back to you soon.`);
    setFormData({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <section
      id="about"
      style={{
        padding: '56px 24px',
        background: 'linear-gradient(180deg, #FFFFFF 0%, #F5EAF8 100%)',
        borderTop: '1.5px solid #EADAF5',
      }}
    >
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Section Header */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h2
            style={{
              fontFamily: "'Outfit', 'Playfair Display', serif",
              fontWeight: 800,
              fontSize: '28px',
              color: '#3F2A56',
              marginBottom: '8px',
            }}
          >
            Get In Touch
          </h2>
          <p style={{ fontFamily: "'Quicksand', sans-serif", fontWeight: 500, fontSize: '13.5px', color: 'rgba(63,42,86,0.65)', maxWidth: '480px', margin: '0 auto' }}>
            Have questions about custom sizes, delivery times, or specific yarn colors? Send us a message or contact us directly.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          {/* Left Column: Direct Contact Info */}
          <div
            style={{
              background: 'white',
              border: '1.5px solid #F3D7FF',
              borderRadius: '24px',
              padding: '32px',
              boxShadow: '0 4px 16px rgba(155,77,224,0.04)',
            }}
          >
            <h3 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '18px', color: '#3F2A56', marginBottom: '20px' }}>Connect Directly</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '14px', background: '#EFE3FF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9B4DE0', flexShrink: 0 }}>
                  <Phone style={{ width: '18px', height: '18px' }} />
                </div>
                <div>
                  <div style={{ fontSize: '10px', fontWeight: 800, color: 'rgba(63,42,86,0.5)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Phone / WhatsApp</div>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#3F2A56', marginTop: '2px' }}>+94 76 727 0603</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '14px', background: '#F5EAF8', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#E978A7', flexShrink: 0 }}>
                  <Mail style={{ width: '18px', height: '18px' }} />
                </div>
                <div>
                  <div style={{ fontSize: '10px', fontWeight: 800, color: 'rgba(63,42,86,0.5)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Email</div>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#3F2A56', marginTop: '2px' }}>artofthechain@gmail.com</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '14px', background: '#EFE3FF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9B4DE0', flexShrink: 0 }}>
                  <MapPin style={{ width: '18px', height: '18px' }} />
                </div>
                <div>
                  <div style={{ fontSize: '10px', fontWeight: 800, color: 'rgba(63,42,86,0.5)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Location</div>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#3F2A56', marginTop: '2px' }}>Colombo, Sri Lanka</div>
                </div>
              </div>
            </div>

            {/* Social Links */}
            <div style={{ borderTop: '1.5px solid #F3D7FF', paddingTop: '16px' }}>
              <div style={{ fontSize: '10px', fontWeight: 800, color: 'rgba(63,42,86,0.5)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '12px' }}>Follow Our Progress</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {[
                  { icon: <MessageCircle style={{ width: '14px', height: '14px', color: '#25D366' }} />, label: 'WhatsApp', href: 'https://wa.me/94767270603' },
                  { icon: <span style={{ fontSize: '13px' }}>📷</span>, label: 'Instagram', href: 'https://instagram.com' },
                  { icon: <span style={{ fontSize: '13px', color: '#1877F2', fontWeight: 800 }}>f</span>, label: 'Facebook', href: 'https://facebook.com' },
                  { icon: <TikTokIcon style={{ width: '13px', height: '13px', color: '#3F2A56' }} />, label: 'TikTok', href: 'https://tiktok.com' },
                ].map(({ icon, label, href }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      border: '1.5px solid #F3D7FF',
                      borderRadius: '14px',
                      background: 'white',
                      padding: '6px 12px',
                      fontSize: '12px',
                      fontWeight: 700,
                      color: '#3F2A56',
                      textDecoration: 'none',
                      transition: 'all 0.15s',
                      fontFamily: "'Quicksand', sans-serif",
                    }}
                    className="hover:bg-lavender/30 hover:scale-105 active:scale-95 transition-transform"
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
            style={{
              background: 'white',
              border: '1.5px solid #F3D7FF',
              borderRadius: '24px',
              padding: '32px',
              boxShadow: '0 4px 16px rgba(155,77,224,0.04)',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}
          >
            <h3 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '18px', color: '#3F2A56', marginBottom: '8px' }}>Send a Message</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label style={{ display: 'block', fontSize: '10px', fontWeight: 800, color: 'rgba(63,42,86,0.6)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '6px' }}>Name</label>
                <input type="text" name="name" required value={formData.name} onChange={handleChange} placeholder="Jane Doe" style={{ width: '100%', borderRadius: '14px', border: '1.5px solid #F3D7FF', background: 'white', padding: '10px 14px', fontSize: '13px', color: '#3F2A56', outline: 'none', fontFamily: "'Quicksand', sans-serif", fontWeight: 600 }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '10px', fontWeight: 800, color: 'rgba(63,42,86,0.6)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '6px' }}>Email</label>
                <input type="email" name="email" required value={formData.email} onChange={handleChange} placeholder="jane@example.com" style={{ width: '100%', borderRadius: '14px', border: '1.5px solid #F3D7FF', background: 'white', padding: '10px 14px', fontSize: '13px', color: '#3F2A56', outline: 'none', fontFamily: "'Quicksand', sans-serif", fontWeight: 600 }} />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '10px', fontWeight: 800, color: 'rgba(63,42,86,0.6)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '6px' }}>Subject</label>
              <input type="text" name="subject" required value={formData.subject} onChange={handleChange} placeholder="Custom Order Inquiry" style={{ width: '100%', borderRadius: '14px', border: '1.5px solid #F3D7FF', background: 'white', padding: '10px 14px', fontSize: '13px', color: '#3F2A56', outline: 'none', fontFamily: "'Quicksand', sans-serif", fontWeight: 600 }} />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '10px', fontWeight: 800, color: 'rgba(63,42,86,0.6)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '6px' }}>Message</label>
              <textarea name="message" required rows={4} value={formData.message} onChange={handleChange} placeholder="Describe your inquiry..." style={{ width: '100%', borderRadius: '14px', border: '1.5px solid #F3D7FF', background: 'white', padding: '10px 14px', fontSize: '13px', color: '#3F2A56', outline: 'none', fontFamily: "'Quicksand', sans-serif", fontWeight: 600, resize: 'none' }} />
            </div>

            <button
              type="submit"
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                background: '#9B4DE0',
                border: 'none',
                borderRadius: '999px',
                padding: '14px',
                fontSize: '14px',
                fontWeight: 700,
                color: 'white',
                cursor: 'pointer',
                fontFamily: "'Quicksand', sans-serif",
                boxShadow: '0 4px 16px rgba(155,77,224,0.3)',
                transition: 'all 0.15s',
                marginTop: '4px',
              }}
              className="hover:scale-[1.02] active:scale-95 transition-transform"
            >
              <Send style={{ width: '16px', height: '16px' }} />
              Send Message
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
