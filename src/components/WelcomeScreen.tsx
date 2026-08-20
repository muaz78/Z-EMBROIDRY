import React, { useState, useEffect } from 'react';
import { ArrowRight, Sparkles, X } from 'lucide-react';
import { ZEmbroideryLogo } from './ZEmbroideryLogo';

interface WelcomeScreenProps {
  onExplore?: () => void;
  onCustom?: () => void;
  onSkip?: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onExplore, onCustom, onSkip }) => {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  const handleAction = (actionFn?: () => void) => {
    setIsVisible(false);
    if (typeof actionFn === 'function') {
      actionFn();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E1714] text-[#FAF8F5] overflow-hidden">
      {/* Background imagery with luxury overlay */}
      <div className="absolute inset-0 z-0 opacity-40 mix-blend-luminosity">
        <img
          src="https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=1920&q=80"
          alt="Handcraft embroidery texture"
          className="w-full h-full object-cover scale-105 animate-pulse transition-all duration-1000"
          referrerPolicy="no-referrer"
        />
      </div>

      <div className="absolute inset-0 bg-gradient-to-t from-[#120D0B] via-[#1E1714]/80 to-[#120D0B]/90 z-10" />

      {/* Skip button */}
      <button
        onClick={() => handleAction(onSkip)}
        className="absolute top-6 right-6 z-30 flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-widest text-[#E8D8CE]/80 hover:text-[#FFFFFF] transition-colors bg-white/5 backdrop-blur-md rounded-full border border-white/10"
      >
        Skip <ArrowRight className="w-3.5 h-3.5" />
      </button>

      {/* Main welcome card */}
      <div className="relative z-20 max-w-2xl px-6 text-center space-y-6 animate-fade-in flex flex-col items-center">
        <ZEmbroideryLogo size={110} className="bg-[#FAF8F5] p-2 rounded-full shadow-2xl ring-4 ring-[#8C6D58]/30 mb-1" />

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#3B2C24]/80 border border-[#8C6D58]/40 text-[#E8D8CE] text-xs font-medium tracking-widest uppercase">
          <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" /> Artisanal Couture & Embroidery Studio
        </div>

        <div className="space-y-4">
          <h1 className="text-4xl md:text-6xl font-serif tracking-tight text-[#FAF8F5]">
            Z EMBROIDERY
          </h1>
          <div className="h-0.5 w-16 bg-[#D4AF37] mx-auto rounded-full" />
          <p className="text-lg md:text-xl font-serif italic text-[#D8C3B5]">
            Where Every Thread Tells a Story.
          </p>
          <p className="text-sm text-[#C2B2A3] max-w-md mx-auto leading-relaxed">
            Exquisite handcrafted embroidery, personalized heirloom wear, and custom couture tailored by master indian artisans.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <button
            onClick={() => handleAction(onExplore)}
            className="w-full sm:w-auto px-8 py-4 bg-[#FAF8F5] text-[#2C221E] font-medium text-xs tracking-widest uppercase rounded-sm hover:bg-[#E8D8CE] transition-all transform hover:-translate-y-0.5 shadow-xl"
          >
            Explore Collection
          </button>
          <button
            onClick={() => handleAction(onCustom)}
            className="w-full sm:w-auto px-8 py-4 bg-transparent border border-[#E8D8CE]/40 text-[#FAF8F5] font-medium text-xs tracking-widest uppercase rounded-sm hover:bg-white/10 transition-all transform hover:-translate-y-0.5"
          >
            Custom Embroidery
          </button>
        </div>
      </div>
    </div>
  );
};
