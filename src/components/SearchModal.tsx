import React, { useState, useEffect } from 'react';
import { Search, X, ArrowRight } from 'lucide-react';
import { Product } from '../types';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProduct: (slug: string) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose, onSelectProduct }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timer = setTimeout(() => {
      setLoading(true);
      fetch(`/api/products?search=${encodeURIComponent(query)}`)
        .then(res => res.json())
        .then(data => {
          setResults(Array.isArray(data) ? data : []);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }, 200);

    return () => clearTimeout(timer);
  }, [query]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-2xl bg-[#FAF8F5] text-[#2C221E] rounded-lg shadow-2xl z-10 overflow-hidden border border-[#E8D8CE]">
        <div className="p-4 border-b border-[#E8D8CE] flex items-center gap-3 bg-white">
          <Search className="w-5 h-5 text-[#8C6D58]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search kurtis, dupattas, zardozi embroidery, motifs..."
            autoFocus
            className="w-full text-sm bg-transparent focus:outline-none placeholder-[#8C6D58]/60"
          />
          <button onClick={onClose} className="p-1 text-[#68584E] hover:text-[#2C221E]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 max-h-[60vh] overflow-y-auto">
          {loading ? (
            <p className="text-xs text-[#8C6D58] text-center py-8">Searching artisan catalog...</p>
          ) : results.length > 0 ? (
            <div className="space-y-4">
              <p className="text-xs uppercase tracking-wider text-[#8C6D58] font-semibold">Found {results.length} Products</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {results.map((product) => (
                  <div
                    key={product.id}
                    onClick={() => {
                      onSelectProduct(product.slug);
                      onClose();
                    }}
                    className="flex gap-3 p-2 rounded border border-transparent hover:border-[#E8D8CE] hover:bg-[#F4EFEA] cursor-pointer transition-all"
                  >
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="w-14 h-16 object-cover rounded bg-[#E8D8CE]/40"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <h4 className="text-xs font-semibold text-[#2C221E] line-clamp-1">{product.name}</h4>
                      <p className="text-[11px] text-[#8C6D58]">{product.category}</p>
                      <p className="text-xs font-bold text-[#2C221E] mt-1">₹{product.price.toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : query.trim() ? (
            <div className="text-center py-8 text-xs text-[#8C6D58]">
              No embroidery products matched "{query}".
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-xs uppercase tracking-wider text-[#8C6D58] font-semibold">Popular Searches</p>
              <div className="flex flex-wrap gap-2">
                {['Silk Kurti', 'Zardozi Dupatta', 'Bridal Veil', 'Personalized Potli', 'Cushion Covers'].map(term => (
                  <button
                    key={term}
                    onClick={() => setQuery(term)}
                    className="px-3 py-1 bg-[#F4EFEA] text-xs text-[#2C221E] rounded-full hover:bg-[#E8D8CE] transition-colors"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
