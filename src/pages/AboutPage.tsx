import React from 'react';
import { Sparkles, Heart, ShieldCheck, Users, Compass, Award } from 'lucide-react';

interface AboutPageProps {
  onNavigate: (tab: string, param?: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      
      {/* Hero Section */}
      <div className="relative bg-[#1E1714] text-[#FAF8F5] rounded-xl p-8 sm:p-16 text-center space-y-4 overflow-hidden border border-[#D4AF37]/30 shadow-2xl">
        <div className="relative z-10 space-y-3">
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#D4AF37] bg-[#D4AF37]/10 px-3 py-1 rounded-full">
            Our Legacy & Artisan Heritage
          </span>
          <h1 className="text-3xl sm:text-5xl font-serif">The Soul of Z Embroidery</h1>
          <p className="text-xs sm:text-sm text-[#C2B2A3] max-w-2xl mx-auto leading-relaxed">
            Preserving centuries of Indian hand needlework, Zardozi wirework, and silk thread artistry for discerning patrons across the globe.
          </p>
        </div>
      </div>

      {/* Brand Narrative */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-4">
          <span className="text-[10px] uppercase font-bold tracking-widest text-[#8C6D58]">
            Craftsmanship Story
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif text-[#2C221E] font-medium">
            Where Heritage Techniques Meet Modern Elegance
          </h2>
          <p className="text-xs text-[#68584E] leading-relaxed">
            Founded with an unyielding commitment to slow fashion and artisanal dignity, Z Embroidery brings together master Karigars (craftsmen) who have inherited multi-generational techniques in Zardozi, Aari, Resham, and Dabka work.
          </p>
          <p className="text-xs text-[#68584E] leading-relaxed">
            Every stitch is drawn by hand, every metallic zari thread coiled with precision, and every garment crafted as a timeless heirloom piece meant to be passed down through generations.
          </p>

          <div className="pt-4 grid grid-cols-2 gap-4">
            <div className="p-4 bg-white rounded border border-[#E8D8CE] space-y-1">
              <h3 className="text-2xl font-serif font-bold text-[#2C221E]">35+</h3>
              <p className="text-[11px] text-[#8C6D58] font-bold uppercase">Master Karigars</p>
            </div>
            <div className="p-4 bg-white rounded border border-[#E8D8CE] space-y-1">
              <h3 className="text-2xl font-serif font-bold text-[#2C221E]">2,500+</h3>
              <p className="text-[11px] text-[#8C6D58] font-bold uppercase">Custom Commissions</p>
            </div>
          </div>
        </div>

        <div className="bg-[#F4EFEA] rounded-lg p-3 border border-[#E8D8CE] overflow-hidden shadow-sm">
          <img
            src="https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1000&q=80"
            alt="Artisan Crafting"
            className="w-full h-96 object-cover rounded"
          />
        </div>
      </div>

      {/* Our Values */}
      <div className="space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-serif text-[#2C221E]">Pillars of Our Atelier</h2>
          <p className="text-xs text-[#8C6D58]">Built on transparency, fair artisan wages, and uncompromising quality.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg border border-[#E8D8CE] space-y-3">
            <Award className="w-8 h-8 text-[#8C6D58]" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#2C221E]">100% Authentic Handwork</h3>
            <p className="text-xs text-[#68584E] leading-relaxed">
              We strictly reject machine-printed substitutes. Every bead, sequin, and zari wire is set by human hands.
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg border border-[#E8D8CE] space-y-3">
            <Users className="w-8 h-8 text-[#8C6D58]" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#2C221E]">Fair Artisan Wages</h3>
            <p className="text-xs text-[#68584E] leading-relaxed">
              We empower local craft communities with ethical working environments, healthcare, and above-market wages.
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg border border-[#E8D8CE] space-y-3">
            <Sparkles className="w-8 h-8 text-[#8C6D58]" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#2C221E]">Custom Couture Atelier</h3>
            <p className="text-xs text-[#68584E] leading-relaxed">
              From bespoke bridal trousseaus to monogrammed gifts, our design studio collaborates directly with patrons.
            </p>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="bg-[#2C221E] text-white p-8 sm:p-12 rounded-xl text-center space-y-4">
        <h2 className="text-2xl font-serif font-medium">Begin Your Bespoke Embroidery Journey</h2>
        <p className="text-xs text-[#C2B2A3] max-w-lg mx-auto">
          Have an idea or custom bridal motif in mind? Submit your reference design and receive a tailored quotation.
        </p>
        <button
          onClick={() => onNavigate('custom-embroidery')}
          className="px-8 py-3 bg-[#D4AF37] hover:bg-white hover:text-[#2C221E] text-[#2C221E] text-xs font-bold uppercase tracking-widest rounded transition-all"
        >
          Request Custom Embroidery
        </button>
      </div>

    </div>
  );
};
