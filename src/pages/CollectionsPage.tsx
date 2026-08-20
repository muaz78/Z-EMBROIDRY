import React, { useState, useEffect } from 'react';
import { Collection } from '../types';
import { Sparkles, ArrowRight } from 'lucide-react';

interface CollectionsPageProps {
  onNavigate: (tab: string, param?: string) => void;
}

export const CollectionsPage: React.FC<CollectionsPageProps> = ({ onNavigate }) => {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/collections')
      .then(res => res.json())
      .then(data => {
        setCollections(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      
      {/* Header */}
      <div className="text-center space-y-3 bg-[#1E1714] text-[#FAF8F5] p-10 sm:p-16 rounded-xl border border-[#D4AF37]/30 shadow-xl">
        <span className="text-[10px] uppercase font-bold tracking-widest text-[#D4AF37]">
          Curated Studio Archives
        </span>
        <h1 className="text-3xl sm:text-5xl font-serif">Curated Embroidery Collections</h1>
        <p className="text-xs sm:text-sm text-[#C2B2A3] max-w-xl mx-auto">
          Explore our seasonal edits, from majestic Zardozi bridal trousseaus to contemporary chikankari and monogrammed lifestyle luxuries.
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center text-xs text-[#8C6D58]">
          Loading studio collections...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {collections.map(col => (
            <div
              key={col.id}
              className="group bg-white rounded-lg border border-[#E8D8CE] overflow-hidden hover:border-[#8C6D58] transition-all shadow-sm hover:shadow-md flex flex-col justify-between"
            >
              <div className="relative aspect-4/3 overflow-hidden bg-[#F4EFEA]">
                <img
                  src={col.bannerImage}
                  alt={col.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-80" />
                <div className="absolute bottom-4 left-4 right-4 text-white space-y-1">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-[#D4AF37] flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> Featured Collection
                  </span>
                  <h2 className="text-xl font-serif font-medium">{col.title}</h2>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <p className="text-xs text-[#68584E] leading-relaxed line-clamp-3">
                  {col.description}
                </p>

                <button
                  onClick={() => onNavigate('shop', col.slug)}
                  className="w-full py-2.5 bg-[#FAF8F5] hover:bg-[#2C221E] hover:text-white border border-[#D8C3B5] text-[#2C221E] text-xs font-bold uppercase tracking-wider rounded transition-colors flex items-center justify-center gap-2"
                >
                  Explore Collection <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};
