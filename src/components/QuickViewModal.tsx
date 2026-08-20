import React, { useState } from 'react';
import { X, Star, ShoppingBag, Heart, Check, Sparkles } from 'lucide-react';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
  onViewFullDetails: (slug: string) => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({ product, onClose, onViewFullDetails }) => {
  if (!product) return null;

  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || 'M');
  const [selectedColor, setSelectedColor] = useState(product.colors[0] || 'Default');
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const isWishlisted = isInWishlist(product.id);

  const handleAddToCart = () => {
    addToCart({
      productId: product.id,
      productName: product.name,
      slug: product.slug,
      image: product.images[0],
      unitPrice: product.price,
      quantity,
      size: selectedSize,
      color: selectedColor
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-3xl bg-[#FAF8F5] text-[#2C221E] rounded-lg shadow-2xl z-10 overflow-hidden border border-[#E8D8CE] max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/80 hover:bg-white text-[#2C221E] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Image */}
          <div className="bg-[#F4EFEA] p-6 flex items-center justify-center">
            <img
              src={product.images[0]}
              alt={product.name}
              className="w-full h-80 object-cover rounded shadow-md"
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Details */}
          <div className="p-6 flex flex-col justify-between space-y-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E8D8CE] text-[#8C6D58] text-[10px] uppercase font-bold tracking-wider">
                <Sparkles className="w-3 h-3" /> {product.category}
              </div>

              <h2 className="text-xl font-serif text-[#2C221E] mt-2 font-medium">{product.name}</h2>

              <div className="flex items-center gap-2 mt-2">
                <div className="flex text-[#D4AF37]">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${i < Math.floor(product.rating) ? 'fill-current' : 'text-gray-300'}`}
                    />
                  ))}
                </div>
                <span className="text-xs font-semibold text-[#8C6D58]">{product.rating} ({product.reviewCount} reviews)</span>
              </div>

              <div className="flex items-baseline gap-3 mt-3">
                <span className="text-xl font-bold text-[#2C221E]">₹{product.price.toLocaleString('en-IN')}</span>
                {product.compareAtPrice && (
                  <span className="text-xs text-[#8C6D58] line-through">₹{product.compareAtPrice.toLocaleString('en-IN')}</span>
                )}
              </div>

              <p className="text-xs text-[#68584E] mt-3 leading-relaxed line-clamp-3">
                {product.shortDescription || product.description}
              </p>
            </div>

            {/* Selectors */}
            <div className="space-y-3 pt-2 border-t border-[#E8D8CE]">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#2C221E] mb-1.5">
                  Select Size
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map(size => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-3 py-1 text-xs border rounded transition-all ${
                        selectedSize === size
                          ? 'bg-[#2C221E] text-white border-[#2C221E]'
                          : 'bg-white text-[#2C221E] border-[#D8C3B5] hover:border-[#2C221E]'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={handleAddToCart}
                  className={`flex-1 py-3 text-xs uppercase tracking-widest font-semibold rounded transition-all flex items-center justify-center gap-2 ${
                    added
                      ? 'bg-green-700 text-white'
                      : 'bg-[#2C221E] hover:bg-[#8C6D58] text-white shadow-md'
                  }`}
                >
                  {added ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
                  {added ? 'Added to Bag' : 'Add to Bag'}
                </button>

                <button
                  onClick={() => toggleWishlist(product.id)}
                  className={`p-3 border rounded transition-colors ${
                    isWishlisted ? 'bg-red-50 border-red-200 text-red-600' : 'bg-white border-[#D8C3B5] text-[#2C221E]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                </button>
              </div>

              <button
                onClick={() => {
                  onClose();
                  onViewFullDetails(product.slug);
                }}
                className="w-full text-center text-xs text-[#8C6D58] underline font-semibold hover:text-[#2C221E] pt-2"
              >
                View Full Product Details →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
