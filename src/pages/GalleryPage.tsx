import React, { useState, useEffect } from 'react';
import { GalleryItem } from '../types';
import { Sparkles, Eye, ArrowRight } from 'lucide-react';

interface GalleryPageProps {
  onNavigate: (tab: string, param?: string) => void;
}

export const GalleryPage: React.FC<GalleryPageProps> = ({ onNavigate }) => {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [filter, setFilter] = useState<string>('ALL');
  const [selectedImage, setSelectedImage] = useState<GalleryItem | null>(null);

  useEffect(() => {
    fetch('/api/gallery')
      .then(res => res.json())
      .then(data => setItems(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  const categories = ['ALL', 'Bridal Dupattas', 'Zardozi Micro-Details', 'Atelier Crafting', 'Personalized Monograms'];

  const filteredItems = filter === 'ALL'
    ? items
    : items.filter(i => i.category.toLowerCase().includes(filter.toLowerCase()) || filter.toLowerCase().includes(i.category.toLowerCase()));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Header */}
      <div className="text-center space-y-3 bg-[#1E1714] text-[#FAF8F5] p-10 sm:p-16 rounded-xl border border-[#D4AF37]/30 shadow-xl">
        <span className="text-[10px] uppercase font-bold tracking-widest text-[#D4AF37]">
          Artisanal Visual Archives
        </span>
        <h1 className="text-3xl sm:text-5xl font-serif">Artistry Lookbook & Portfolio</h1>
        <p className="text-xs sm:text-sm text-[#C2B2A3] max-w-xl mx-auto">
          Immerse yourself in close-ups of hand embroidery, zari wire textures, silk thread motifs, and bespoke atelier creations.
        </p>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap justify-center gap-2">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-full transition-all ${
              filter === cat
                ? 'bg-[#2C221E] text-white shadow-sm'
                : 'bg-white border border-[#D8C3B5] text-[#2C221E] hover:border-[#2C221E]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Masonry / Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredItems.map(item => (
          <div
            key={item.id}
            onClick={() => setSelectedImage(item)}
            className="group relative bg-[#F4EFEA] rounded-lg overflow-hidden border border-[#E8D8CE] aspect-4/5 cursor-pointer hover:shadow-lg transition-all"
          >
            <img
              src={item.imageUrl || item.image}
              alt={item.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-6 text-white">
              <span className="text-[10px] uppercase font-bold text-[#D4AF37]">{item.category}</span>
              <h3 className="text-sm font-serif font-bold">{item.title}</h3>
              <p className="text-[11px] text-[#C2B2A3] line-clamp-2 pt-1">{item.description}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Lightbox Modal */}
      {selectedImage && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white max-w-2xl w-full rounded-xl overflow-hidden shadow-2xl relative border border-[#E8D8CE]">
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black"
            >
              ✕
            </button>
            <img src={selectedImage.imageUrl || selectedImage.image} alt={selectedImage.title} className="w-full max-h-96 object-cover" />
            <div className="p-6 space-y-3 bg-[#FAF8F5]">
              <span className="text-[10px] uppercase font-bold text-[#8C6D58]">{selectedImage.category}</span>
              <h3 className="text-xl font-serif text-[#2C221E]">{selectedImage.title}</h3>
              <p className="text-xs text-[#68584E] leading-relaxed">{selectedImage.description}</p>
              
              <div className="pt-2 flex justify-between items-center">
                <span className="text-[11px] text-[#8C6D58] italic">Handcrafted in our Delhi Atelier</span>
                <button
                  onClick={() => {
                    setSelectedImage(null);
                    onNavigate('custom-embroidery');
                  }}
                  className="px-5 py-2 bg-[#2C221E] text-white text-xs font-bold uppercase tracking-widest rounded hover:bg-[#8C6D58]"
                >
                  Request Similar Custom Design
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
