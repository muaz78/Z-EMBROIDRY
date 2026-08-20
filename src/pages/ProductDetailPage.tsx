import React, { useState, useEffect } from 'react';
import { Star, Heart, ShoppingBag, Truck, RotateCcw, ShieldCheck, Sparkles, Check, ChevronRight } from 'lucide-react';
import { Product, Review } from '../types';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { productService, reviewService } from '../services';

interface ProductDetailPageProps {
  slug: string;
  onNavigate: (tab: string, param?: string) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ slug, onNavigate }) => {
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [activeImage, setActiveImage] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [loading, setLoading] = useState(true);

  // New review form
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewComment, setNewReviewComment] = useState('');
  const [newReviewName, setNewReviewName] = useState('');
  const [newReviewEmail, setNewReviewEmail] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  useEffect(() => {
    setLoading(true);
    productService.getProductBySlug(slug)
      .then(data => {
        if (data && !('error' in data)) {
          setProduct(data);
          setActiveImage(data.images[0] || '');
          setSelectedSize(data.sizes[0] || '');
          setSelectedColor(data.colors[0] || '');

          reviewService.getReviews(data.id)
            .then(revs => setReviews(Array.isArray(revs) ? revs : []))
            .catch(() => {});
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return <div className="text-center py-20 text-xs text-[#8C6D58]">Loading embroidery detail...</div>;
  }

  if (!product) {
    return (
      <div className="max-w-2xl mx-auto py-20 text-center space-y-4">
        <h2 className="text-2xl font-serif text-[#2C221E]">Product Not Found</h2>
        <p className="text-xs text-[#8C6D58]">The requested embroidery piece might have been archived or moved.</p>
        <button
          onClick={() => onNavigate('shop')}
          className="px-6 py-2.5 bg-[#8C6D58] text-white text-xs uppercase tracking-widest rounded"
        >
          Back to Shop
        </button>
      </div>
    );
  }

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

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewComment || !newReviewName || !product) return;

    try {
      await reviewService.submitReview({
        productId: product.id,
        productName: product.name,
        customerName: newReviewName,
        customerEmail: newReviewEmail,
        rating: newReviewRating,
        comment: newReviewComment,
        isVerifiedPurchase: true
      });

      setReviewSubmitted(true);
      setNewReviewComment('');
    } catch (err) {
      console.error('Review submit error', err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-[#8C6D58]">
        <button onClick={() => onNavigate('home')} className="hover:underline">Home</button>
        <ChevronRight className="w-3.5 h-3.5" />
        <button onClick={() => onNavigate('shop')} className="hover:underline">Shop</button>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#2C221E] font-medium line-clamp-1">{product.name}</span>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        {/* Images Column */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-[#F4EFEA] rounded-lg overflow-hidden border border-[#E8D8CE] shadow-sm">
            <img
              src={activeImage || product.images[0]}
              alt={product.name}
              className="w-full h-[500px] object-cover"
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Thumbnails */}
          {product.images.length > 1 && (
            <div className="flex gap-4 overflow-x-auto pb-2">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(img)}
                  className={`relative w-20 h-24 rounded border overflow-hidden flex-shrink-0 transition-all ${
                    activeImage === img ? 'border-[#2C221E] ring-2 ring-[#2C221E]' : 'border-[#E8D8CE] opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Purchase Info Column */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2 border-b border-[#E8D8CE] pb-6">
            <span className="inline-block px-3 py-0.5 rounded-full bg-[#E8D8CE] text-[#8C6D58] text-[10px] uppercase font-bold tracking-widest">
              {product.category}
            </span>
            <h1 className="text-2xl sm:text-3xl font-serif text-[#2C221E] font-medium">{product.name}</h1>

            <div className="flex items-center gap-2 pt-1">
              <div className="flex text-[#D4AF37]">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${i < Math.floor(product.rating) ? 'fill-current' : 'text-gray-300'}`}
                  />
                ))}
              </div>
              <span className="text-xs font-semibold text-[#8C6D58]">{product.rating} ({product.reviewCount} reviews)</span>
            </div>

            <div className="flex items-baseline gap-3 pt-3">
              <span className="text-2xl font-bold text-[#2C221E]">₹{product.price.toLocaleString('en-IN')}</span>
              {product.compareAtPrice && (
                <span className="text-sm text-[#8C6D58] line-through">₹{product.compareAtPrice.toLocaleString('en-IN')}</span>
              )}
              <span className="text-xs text-green-700 font-bold bg-green-50 px-2 py-0.5 rounded border border-green-200">
                In Stock ({product.stock} available)
              </span>
            </div>
          </div>

          <p className="text-xs text-[#68584E] leading-relaxed">
            {product.description}
          </p>

          {/* Product Specifications */}
          <div className="bg-[#F4EFEA] p-4 rounded border border-[#E8D8CE] space-y-1 text-xs text-[#68584E]">
            <p><strong className="text-[#2C221E]">Material:</strong> {product.material}</p>
            <p><strong className="text-[#2C221E]">Embroidery Style:</strong> {product.embroideryType}</p>
            <p><strong className="text-[#2C221E]">SKU:</strong> {product.sku}</p>
          </div>

          {/* Size & Color Selectors */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#2C221E] mb-2">
                Select Size
              </label>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map(size => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-2 text-xs border rounded transition-all ${
                      selectedSize === size
                        ? 'bg-[#2C221E] text-white border-[#2C221E] font-bold'
                        : 'bg-white text-[#2C221E] border-[#D8C3B5] hover:border-[#2C221E]'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {product.colors.length > 0 && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#2C221E] mb-2">
                  Select Color
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map(color => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`px-3 py-1.5 text-xs border rounded transition-all ${
                        selectedColor === color
                          ? 'bg-[#8C6D58] text-white border-[#8C6D58] font-bold'
                          : 'bg-white text-[#2C221E] border-[#D8C3B5]'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 pt-2">
              <div className="flex items-center border border-[#D8C3B5] rounded bg-white px-3 py-2">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="text-xs font-bold px-2">-</button>
                <span className="text-xs font-bold px-3">{quantity}</span>
                <button onClick={() => setQuantity(quantity + 1)} className="text-xs font-bold px-2">+</button>
              </div>

              <button
                onClick={handleAddToCart}
                className={`flex-1 py-3 text-xs uppercase tracking-widest font-semibold rounded transition-all flex items-center justify-center gap-2 ${
                  added ? 'bg-green-700 text-white' : 'bg-[#2C221E] hover:bg-[#8C6D58] text-white shadow-lg'
                }`}
              >
                {added ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
                {added ? 'Added to Bag' : 'Add to Bag'}
              </button>

              <button
                onClick={() => toggleWishlist(product.id)}
                className={`p-3 border rounded transition-colors ${
                  isInWishlist(product.id) ? 'bg-red-50 border-red-200 text-red-600' : 'bg-white border-[#D8C3B5] text-[#2C221E]'
                }`}
              >
                <Heart className={`w-4 h-4 ${isInWishlist(product.id) ? 'fill-current' : ''}`} />
              </button>
            </div>
          </div>

          {/* Shipping & Returns */}
          <div className="space-y-3 pt-6 border-t border-[#E8D8CE] text-xs text-[#68584E]">
            <div className="flex items-center gap-3">
              <Truck className="w-4 h-4 text-[#8C6D58]" />
              <span>{product.shippingInfo}</span>
            </div>
            <div className="flex items-center gap-3">
              <RotateCcw className="w-4 h-4 text-[#8C6D58]" />
              <span>{product.returnInfo}</span>
            </div>
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-4 h-4 text-[#8C6D58]" />
              <span>100% Handworked Authenticity Guaranteed</span>
            </div>
          </div>
        </div>

      </div>

      {/* Care Instructions & Reviews Tabs */}
      <div className="bg-white rounded-lg border border-[#E8D8CE] p-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-3">
            <h3 className="text-lg font-serif text-[#2C221E] font-medium">Garment Care & Maintenance</h3>
            <p className="text-xs text-[#68584E] leading-relaxed">{product.careInstructions}</p>
          </div>

          <div className="space-y-3">
            <h3 className="text-lg font-serif text-[#2C221E] font-medium">Customization Option</h3>
            <p className="text-xs text-[#68584E] leading-relaxed">
              Want this design on a different fabric or color? You can request a bespoke version using our <button onClick={() => onNavigate('custom-embroidery')} className="text-[#8C6D58] underline font-bold">Custom Embroidery Request Portal</button>.
            </p>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="border-t border-[#E8D8CE] pt-8 space-y-6">
          <h3 className="text-xl font-serif text-[#2C221E]">Customer Reviews ({reviews.length})</h3>

          {/* Review List */}
          <div className="space-y-4">
            {reviews.map(rev => (
              <div key={rev.id} className="p-4 bg-[#FAF8F5] rounded border border-[#E8D8CE] space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-[#2C221E]">{rev.customerName}</span>
                  <div className="flex text-[#D4AF37]">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                </div>
                <p className="text-xs text-[#68584E] italic">"{rev.comment}"</p>
              </div>
            ))}
          </div>

          {/* Write a Review */}
          <div className="bg-[#F4EFEA] p-6 rounded border border-[#E8D8CE] space-y-4 max-w-xl">
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#2C221E]">Write a Review</h4>
            {reviewSubmitted ? (
              <p className="text-xs text-green-800 font-bold">Thank you! Your review has been submitted for moderation.</p>
            ) : (
              <form onSubmit={handleSubmitReview} className="space-y-3">
                <div className="flex gap-4">
                  <input
                    type="text"
                    placeholder="Your Name"
                    required
                    value={newReviewName}
                    onChange={(e) => setNewReviewName(e.target.value)}
                    className="flex-1 px-3 py-2 text-xs bg-white border border-[#D8C3B5] rounded"
                  />
                  <input
                    type="email"
                    placeholder="Your Email"
                    required
                    value={newReviewEmail}
                    onChange={(e) => setNewReviewEmail(e.target.value)}
                    className="flex-1 px-3 py-2 text-xs bg-white border border-[#D8C3B5] rounded"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#68584E] mb-1">Rating</label>
                  <select
                    value={newReviewRating}
                    onChange={(e) => setNewReviewRating(Number(e.target.value))}
                    className="px-3 py-1.5 text-xs bg-white border border-[#D8C3B5] rounded"
                  >
                    <option value="5">5 Stars - Excellent</option>
                    <option value="4">4 Stars - Very Good</option>
                    <option value="3">3 Stars - Average</option>
                  </select>
                </div>
                <textarea
                  rows={3}
                  placeholder="Share your feedback about embroidery quality and fit..."
                  required
                  value={newReviewComment}
                  onChange={(e) => setNewReviewComment(e.target.value)}
                  className="w-full p-3 text-xs bg-white border border-[#D8C3B5] rounded"
                />
                <button
                  type="submit"
                  className="px-6 py-2 bg-[#2C221E] text-white text-xs uppercase tracking-widest font-bold rounded"
                >
                  Submit Review
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

    </div>
  );
};
