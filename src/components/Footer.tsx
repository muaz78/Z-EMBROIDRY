import React, { useState } from 'react';
import { Instagram, Facebook, Phone, Mail, MapPin, Send, ShieldCheck, Heart, Sparkles } from 'lucide-react';
import { ZEmbroideryLogo } from './ZEmbroideryLogo';

interface FooterProps {
  onNavigate: (tab: string, param?: string) => void;
  whatsappNumber?: string;
  contactEmail?: string;
  contactPhone?: string;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  whatsappNumber = "919876543210",
  contactEmail = "care@zembroidery.com",
  contactPhone = "+91 98765 43210"
}) => {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail) {
      setSubscribed(true);
      setNewsletterEmail('');
    }
  };

  return (
    <footer className="bg-[#1E1714] text-[#E8D8CE] border-t border-[#3B2C24]">
      {/* Top Value Strip */}
      <div className="border-b border-[#3B2C24] py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-6 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-3">
            <Sparkles className="w-6 h-6 text-[#D4AF37]" />
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#FAF8F5]">Handcrafted Precision</h4>
              <p className="text-[11px] text-[#A69588]">100% artisan hand embroidery</p>
            </div>
          </div>
          <div className="flex items-center justify-center md:justify-start gap-3">
            <ShieldCheck className="w-6 h-6 text-[#D4AF37]" />
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#FAF8F5]">Secure Razorpay Payments</h4>
              <p className="text-[11px] text-[#A69588]">UPI, Cards & NetBanking</p>
            </div>
          </div>
          <div className="flex items-center justify-center md:justify-start gap-3">
            <Heart className="w-6 h-6 text-[#D4AF37]" />
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#FAF8F5]">Custom Design Orders</h4>
              <p className="text-[11px] text-[#A69588]">Tailored quotes & design proofing</p>
            </div>
          </div>
          <div className="flex items-center justify-center md:justify-start gap-3">
            <Phone className="w-6 h-6 text-[#D4AF37]" />
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#FAF8F5]">Artisan Assistance</h4>
              <p className="text-[11px] text-[#A69588]">Direct WhatsApp consultations</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          
          {/* Brand Bio */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-4">
              <ZEmbroideryLogo size={64} className="bg-[#FAF8F5] p-1 rounded-full shadow-md" />
              <div>
                <h3 className="text-2xl font-serif tracking-tight text-[#FAF8F5]">Z EMBROIDERY</h3>
                <p className="text-xs italic text-[#D4AF37] font-serif">Threads of Passion, Patterns of Perfection</p>
              </div>
            </div>
            <p className="text-xs text-[#C2B2A3] leading-relaxed max-w-sm">
              Z Embroidery is a premier handcrafted couture studio blending centuries-old Indian artisan techniques with modern elegance. From custom bridal wear to bespoke monograms, we transform fabric into living heirloom art.
            </p>
            <div className="pt-2 flex items-center space-x-4">
              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-full bg-[#3B2C24] flex items-center justify-center text-[#FAF8F5] hover:bg-[#D4AF37] hover:text-[#1E1714] transition-colors"
                title="WhatsApp Z Embroidery"
              >
                <Phone className="w-4 h-4" />
              </a>
              <a
                href="https://instagram.com/zembroidery_official"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-full bg-[#3B2C24] flex items-center justify-center text-[#FAF8F5] hover:bg-[#D4AF37] hover:text-[#1E1714] transition-colors"
                title="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://facebook.com/zembroidery"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-full bg-[#3B2C24] flex items-center justify-center text-[#FAF8F5] hover:bg-[#D4AF37] hover:text-[#1E1714] transition-colors"
                title="Facebook"
              >
                <Facebook className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#FAF8F5]">Shop & Explore</h4>
            <ul className="space-y-2 text-xs">
              <li><button onClick={() => onNavigate('shop')} className="hover:text-[#FAF8F5] transition-colors">All Products</button></li>
              <li><button onClick={() => onNavigate('collections')} className="hover:text-[#FAF8F5] transition-colors">Traditional Collections</button></li>
              <li><button onClick={() => onNavigate('collections')} className="hover:text-[#FAF8F5] transition-colors">Bridal & Wedding</button></li>
              <li><button onClick={() => onNavigate('custom-embroidery')} className="text-[#D4AF37] hover:underline font-semibold">Custom Design Request</button></li>
              <li><button onClick={() => onNavigate('gallery')} className="hover:text-[#FAF8F5] transition-colors">Embroidery Gallery</button></li>
            </ul>
          </div>

          {/* Help & Policies */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#FAF8F5]">Customer Care</h4>
            <ul className="space-y-2 text-xs">
              <li><button onClick={() => onNavigate('track')} className="hover:text-[#FAF8F5] transition-colors">Track Your Order</button></li>
              <li><button onClick={() => onNavigate('policy')} className="hover:text-[#FAF8F5] transition-colors">Custom Order Policy</button></li>
              <li><button onClick={() => onNavigate('contact')} className="hover:text-[#FAF8F5] transition-colors">Contact & Studio Address</button></li>
              <li><button onClick={() => onNavigate('about')} className="hover:text-[#FAF8F5] transition-colors">Our Craft Heritage</button></li>
              <li><button onClick={() => onNavigate('account')} className="hover:text-[#FAF8F5] transition-colors">My Account & Quotes</button></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#FAF8F5]">Studio Newsletter</h4>
            <p className="text-xs text-[#C2B2A3]">
              Subscribe to receive exclusive collection debuts, artisan stories, and VIP custom discounts.
            </p>
            {subscribed ? (
              <div className="p-3 bg-[#3B2C24] text-[#D4AF37] text-xs rounded border border-[#8C6D58]/50">
                Thank you for subscribing! Welcome to Z Embroidery.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <input
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  className="w-full px-3 py-2 text-xs bg-[#120D0B] border border-[#3B2C24] rounded text-[#FAF8F5] focus:outline-none focus:border-[#D4AF37]"
                />
                <button
                  type="submit"
                  className="w-full py-2 bg-[#8C6D58] hover:bg-[#D4AF37] hover:text-[#1E1714] text-[#FAF8F5] text-xs uppercase tracking-wider font-semibold rounded transition-colors flex items-center justify-center gap-2"
                >
                  Subscribe <Send className="w-3 h-3" />
                </button>
              </form>
            )}
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-[#3B2C24] flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#A69588] gap-4">
          <p>© {new Date().getFullYear()} Z EMBROIDERY. All Rights Reserved. Crafted with passion.</p>
          <div className="flex items-center space-x-4">
            <span>Razorpay Verified</span>
            <span>•</span>
            <span>Made in India</span>
            <span>•</span>
            <button onClick={() => onNavigate('admin-dashboard')} className="underline hover:text-[#FAF8F5]">
              Admin Portal
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
