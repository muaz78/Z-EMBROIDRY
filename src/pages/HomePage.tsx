import React, { useState, useEffect } from 'react';
import { Sparkles, ArrowRight, Star, ShieldCheck, Heart, Clock, Award, CheckCircle2, ChevronRight, Eye, ShoppingBag } from 'lucide-react';
import { Product, Collection, Review, GalleryProject } from '../types';
import { QuickViewModal } from '../components/QuickViewModal';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { productService, reviewService, settingsService } from '../services';

interface HomePageProps {
  onNavigate: (tab: string, param?: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [gallery, setGallery] = useState<GalleryProject[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  useEffect(() => {
    productService.getProducts()
      .then(data => setProducts(Array.isArray(data) ? data : []))
      .catch(() => {});

    productService.getCollections()
      .then(data => setCollections(Array.isArray(data) ? data : []))
      .catch(() => {});

    reviewService.getReviews()
      .then(data => setReviews(Array.isArray(data) ? data : []))
      .catch(() => {});

    settingsService.getGallery()
      .then(data => setGallery(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  const featuredProducts = products.filter(p => p.isFeatured && p.isPublished);
  const newArrivals = products.filter(p => p.isNew && p.isPublished);
  const bestSellers = products.filter(p => p.isBestseller && p.isPublished);

  return (
    <div className="space-y-20 pb-20">
      
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[85vh] flex items-center justify-center bg-[#1E1714] text-[#FAF8F5] overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=1920&q=80"
            alt="Intricate Z Embroidery Handcraft"
            className="w-full h-full object-cover opacity-35 scale-105 transition-transform duration-10000 hover:scale-100"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#120D0B] via-[#120D0B]/80 to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#3B2C24]/80 border border-[#D4AF37]/30 text-[#D4AF37] text-xs font-medium uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5" /> Handcrafted Heritage & Couture
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-serif tracking-tight text-[#FAF8F5] leading-none">
              Stitching Elegance, <br />
              <span className="italic font-normal text-[#D8C3B5]">Wearing Art</span>
            </h1>

            <p className="text-sm sm:text-base text-[#C2B2A3] max-w-xl mx-auto lg:mx-0 leading-relaxed font-sans">
              Where every thread tells a story. Exquisite hand embroidery, personalized bridal heirlooms, and bespoke custom design orders tailored by master artisans.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
              <button
                onClick={() => onNavigate('shop')}
                className="w-full sm:w-auto px-8 py-4 bg-[#FAF8F5] hover:bg-[#E8D8CE] text-[#2C221E] text-xs font-bold uppercase tracking-widest rounded-sm transition-all shadow-xl flex items-center justify-center gap-2"
              >
                Shop Collection <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigate('custom-embroidery')}
                className="w-full sm:w-auto px-8 py-4 bg-transparent hover:bg-white/10 text-[#FAF8F5] border border-[#E8D8CE]/40 text-xs font-bold uppercase tracking-widest rounded-sm transition-all flex items-center justify-center gap-2"
              >
                Custom Order <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 hidden lg:block">
            <div className="relative p-3 bg-white/5 backdrop-blur-md rounded-lg border border-white/10 shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80"
                alt="Royal Hand Embroidered Kurti"
                className="w-full h-[450px] object-cover rounded shadow-inner"
                referrerPolicy="no-referrer"
              />
              <div className="absolute -bottom-6 -left-6 bg-[#2C221E] text-[#FAF8F5] p-4 rounded border border-[#8C6D58] shadow-2xl space-y-1">
                <p className="text-xs font-serif italic text-[#D4AF37]">Featured Masterpiece</p>
                <p className="text-sm font-semibold">Chanderi Rose Kurti</p>
                <p className="text-xs text-[#C2B2A3]">350+ Hours of Artisan Stitches</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TRUST / USP STRIP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#F4EFEA] border border-[#E8D8CE] rounded-xl p-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 text-center">
          <div className="space-y-2">
            <div className="w-10 h-10 mx-auto rounded-full bg-[#E8D8CE] flex items-center justify-center text-[#8C6D58]">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#2C221E]">Handcrafted</h3>
            <p className="text-xs text-[#68584E]">100% authentic artisan needlework</p>
          </div>

          <div className="space-y-2">
            <div className="w-10 h-10 mx-auto rounded-full bg-[#E8D8CE] flex items-center justify-center text-[#8C6D58]">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#2C221E]">Premium Quality</h3>
            <p className="text-xs text-[#68584E]">Fine silk threads & rich fabrics</p>
          </div>

          <div className="space-y-2">
            <div className="w-10 h-10 mx-auto rounded-full bg-[#E8D8CE] flex items-center justify-center text-[#8C6D58]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#2C221E]">Secure Payments</h3>
            <p className="text-xs text-[#68584E]">Razorpay server-verified checkout</p>
          </div>

          <div className="space-y-2">
            <div className="w-10 h-10 mx-auto rounded-full bg-[#E8D8CE] flex items-center justify-center text-[#8C6D58]">
              <Heart className="w-5 h-5" />
            </div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#2C221E]">Custom Designs</h3>
            <p className="text-xs text-[#68584E]">Turn your sketch into embroidery</p>
          </div>

          <div className="space-y-2 sm:col-span-2 lg:col-span-1">
            <div className="w-10 h-10 mx-auto rounded-full bg-[#E8D8CE] flex items-center justify-center text-[#8C6D58]">
              <Clock className="w-5 h-5" />
            </div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#2C221E]">Reliable Delivery</h3>
            <p className="text-xs text-[#68584E]">Track live from loom to doorstep</p>
          </div>
        </div>
      </section>

      {/* 3. COLLECTIONS GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-3xl sm:text-4xl font-serif text-[#2C221E]">Our Collections</h2>
          <div className="h-0.5 w-12 bg-[#8C6D58] mx-auto rounded-full" />
          <p className="text-xs text-[#68584E] uppercase tracking-widest">Explore handcrafted curation across themes</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {collections.slice(0, 6).map((col) => (
            <div
              key={col.id}
              onClick={() => onNavigate('shop', col.slug)}
              className="group relative h-80 rounded-lg overflow-hidden shadow-md cursor-pointer border border-[#E8D8CE]"
            >
              <img
                src={col.image}
                alt={col.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1E1714]/90 via-[#1E1714]/40 to-transparent transition-opacity group-hover:opacity-90" />

              <div className="absolute bottom-0 inset-x-0 p-6 text-[#FAF8F5] space-y-2">
                <h3 className="text-2xl font-serif">{col.name}</h3>
                <p className="text-xs text-[#E8D8CE] line-clamp-2">{col.description}</p>
                <div className="pt-2 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-widest text-[#D4AF37] group-hover:underline">
                  View Collection <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. FEATURED PRODUCTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-end gap-4 border-b border-[#E8D8CE] pb-4">
          <div>
            <span className="text-xs font-bold text-[#8C6D58] uppercase tracking-widest">Selected Masterpieces</span>
            <h2 className="text-3xl font-serif text-[#2C221E]">Featured Embroidery Products</h2>
          </div>
          <button
            onClick={() => onNavigate('shop')}
            className="text-xs font-bold uppercase tracking-widest text-[#8C6D58] hover:text-[#2C221E] flex items-center gap-1"
          >
            View All Products →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredProducts.slice(0, 4).map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onQuickView={() => setSelectedProduct(product)}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </section>

      {/* 5. CUSTOM EMBROIDERY CTA BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative bg-[#1E1714] text-[#FAF8F5] rounded-xl overflow-hidden shadow-2xl p-8 sm:p-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border border-[#8C6D58]/40">
          <div className="lg:col-span-8 space-y-4">
            <span className="inline-block px-3 py-1 bg-[#D4AF37]/20 text-[#D4AF37] text-[11px] font-bold uppercase tracking-widest rounded-full">
              Tailored Artisan Couture
            </span>
            <h2 className="text-3xl sm:text-5xl font-serif leading-tight">
              Have your own embroidery design? <br />
              <span className="italic font-normal text-[#D8C3B5]">Turn your idea into wearable art.</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#C2B2A3] max-w-xl leading-relaxed">
              Upload your custom sketch, wedding monogram, or motif. Select your fabric, thread colors, and placement. Our master artisans will review your artwork and issue an itemized custom quote.
            </p>
            <div className="pt-2">
              <button
                onClick={() => onNavigate('custom-embroidery')}
                className="px-8 py-4 bg-[#D4AF37] hover:bg-[#FAF8F5] text-[#1E1714] font-bold text-xs uppercase tracking-widest rounded-sm transition-all shadow-xl flex items-center gap-2"
              >
                Start Custom Order <Sparkles className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 hidden lg:block">
            <img
              src="https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80"
              alt="Custom Embroidery Motif Proofing"
              className="w-full h-64 object-cover rounded-lg border border-white/20 shadow-xl rotate-2"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </section>

      {/* 6. NEW ARRIVALS */}
      {newArrivals.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-serif text-[#2C221E]">New Arrivals</h2>
            <div className="h-0.5 w-12 bg-[#8C6D58] mx-auto rounded-full" />
            <p className="text-xs text-[#68584E] uppercase tracking-widest">Fresh off the loom this season</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newArrivals.slice(0, 4).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={() => setSelectedProduct(product)}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        </section>
      )}

      {/* 7. REVIEWS & TESTIMONIALS */}
      <section className="bg-[#F4EFEA] border-y border-[#E8D8CE] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-serif text-[#2C221E]">Customer Praise & Reviews</h2>
            <p className="text-xs text-[#68584E] uppercase tracking-widest">Verified experiences from lovers of luxury embroidery</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((rev) => (
              <div key={rev.id} className="bg-white p-6 rounded-lg border border-[#E8D8CE] shadow-sm space-y-3">
                <div className="flex text-[#D4AF37]">
                  {[...Array(rev.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-xs text-[#2C221E] italic leading-relaxed font-serif">"{rev.comment}"</p>
                <div className="pt-2 border-t border-[#F4EFEA] flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-[#2C221E]">{rev.customerName}</span>
                    {rev.productName && <p className="text-[10px] text-[#8C6D58]">{rev.productName}</p>}
                  </div>
                  {rev.isVerifiedPurchase && (
                    <span className="text-[10px] bg-green-100 text-green-800 font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Verified Buyer
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. GALLERY PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex justify-between items-end border-b border-[#E8D8CE] pb-4">
          <div>
            <span className="text-xs font-bold text-[#8C6D58] uppercase tracking-widest">Artisan Archive</span>
            <h2 className="text-3xl font-serif text-[#2C221E]">Embroidery Portfolio Gallery</h2>
          </div>
          <button
            onClick={() => onNavigate('gallery')}
            className="text-xs font-bold uppercase tracking-widest text-[#8C6D58] hover:text-[#2C221E]"
          >
            Explore Full Gallery →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {gallery.slice(0, 3).map((item) => (
            <div key={item.id} className="group relative rounded-lg overflow-hidden h-72 border border-[#E8D8CE]">
              <img
                src={item.image}
                alt={item.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1E1714]/90 via-transparent to-transparent p-6 flex flex-col justify-end text-white">
                <span className="text-[10px] uppercase font-bold text-[#D4AF37] tracking-wider">{item.category}</span>
                <h3 className="text-lg font-serif font-medium">{item.title}</h3>
                <p className="text-xs text-[#D8C3B5] line-clamp-1">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* QUICK VIEW MODAL */}
      <QuickViewModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onViewFullDetails={(slug) => onNavigate('product', slug)}
      />

    </div>
  );
};

interface ProductCardProps {
  product: Product;
  onQuickView: () => void;
  onNavigate: (tab: string, param?: string) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onQuickView, onNavigate }) => {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const isWishlisted = isInWishlist(product.id);

  return (
    <div className="group bg-white rounded-lg overflow-hidden border border-[#E8D8CE] hover:border-[#8C6D58] transition-all shadow-sm hover:shadow-md flex flex-col justify-between">
      <div className="relative overflow-hidden bg-[#F4EFEA] aspect-3/4">
        <img
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          referrerPolicy="no-referrer"
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1">
          {product.isNew && (
            <span className="bg-[#2C221E] text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm">
              New
            </span>
          )}
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="bg-[#8C6D58] text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm">
              {Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)}% OFF
            </span>
          )}
        </div>

        {/* Wishlist toggle */}
        <button
          onClick={() => toggleWishlist(product.id)}
          className={`absolute top-3 right-3 p-2 rounded-full bg-white/80 hover:bg-white transition-colors ${
            isWishlisted ? 'text-red-600' : 'text-[#2C221E]'
          }`}
          title="Wishlist"
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Quick actions overlay */}
        <div className="absolute inset-x-3 bottom-3 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
          <button
            onClick={onQuickView}
            className="flex-1 bg-white/90 hover:bg-white text-[#2C221E] text-[11px] font-bold uppercase tracking-wider py-2 rounded shadow flex items-center justify-center gap-1"
          >
            <Eye className="w-3.5 h-3.5" /> Quick View
          </button>
        </div>
      </div>

      <div className="p-4 space-y-2">
        <span className="text-[10px] uppercase tracking-wider font-semibold text-[#8C6D58]">
          {product.category}
        </span>
        <h3
          onClick={() => onNavigate('product', product.slug)}
          className="text-xs font-semibold text-[#2C221E] line-clamp-1 hover:text-[#8C6D58] cursor-pointer"
        >
          {product.name}
        </h3>

        <div className="flex items-center justify-between pt-1">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-bold text-[#2C221E]">₹{product.price.toLocaleString('en-IN')}</span>
            {product.compareAtPrice && (
              <span className="text-xs text-[#8C6D58] line-through">₹{product.compareAtPrice.toLocaleString('en-IN')}</span>
            )}
          </div>
          <button
            onClick={() =>
              addToCart({
                productId: product.id,
                productName: product.name,
                slug: product.slug,
                image: product.images[0],
                unitPrice: product.price,
                quantity: 1,
                size: product.sizes[0] || 'Standard',
                color: product.colors[0] || 'Default'
              })
            }
            className="p-1.5 bg-[#F4EFEA] hover:bg-[#8C6D58] hover:text-white text-[#2C221E] rounded transition-colors"
            title="Add to cart"
          >
            <ShoppingBag className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
