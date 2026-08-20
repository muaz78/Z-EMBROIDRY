import React, { useState, useEffect } from 'react';
import { Filter, SlidersHorizontal, Eye, Heart, ShoppingBag, X, ChevronDown, Sparkles } from 'lucide-react';
import { Product, Collection } from '../types';
import { QuickViewModal } from '../components/QuickViewModal';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { productService } from '../services';

interface ShopPageProps {
  initialCategory?: string;
  onNavigate: (tab: string, param?: string) => void;
}

export const ShopPage: React.FC<ShopPageProps> = ({ initialCategory, onNavigate }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || '');
  const [selectedCollection, setSelectedCollection] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [priceRange, setPriceRange] = useState<number>(10000);
  const [sortBy, setSortBy] = useState<string>('featured');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  useEffect(() => {
    setLoading(true);
    productService.getProducts({
      sort: sortBy,
      category: selectedCategory || undefined,
      collection: selectedCollection || undefined,
      search: searchQuery || undefined,
    })
      .then(data => {
        let result = Array.isArray(data) ? data : [];
        if (selectedSize) {
          result = result.filter(p => p.sizes.includes(selectedSize));
        }
        if (selectedColor) {
          result = result.filter(p => p.colors.includes(selectedColor));
        }
        result = result.filter(p => p.price <= priceRange);
        setProducts(result);
        setLoading(false);
      })
      .catch(() => setLoading(false));

    productService.getCollections()
      .then(data => setCollections(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, [selectedCategory, selectedCollection, selectedSize, selectedColor, priceRange, sortBy, searchQuery]);

  const categories = ['Traditional Wear', 'Bridal / Wedding', 'Personalized Embroidery', 'Casual Wear', 'Home Decor', 'Accessories & Gifts'];
  const sizes = ['XS', 'S', 'M', 'L', 'XL', 'Free Size'];
  const colors = ['Ivory White', 'Deep Red', 'Blush Pink', 'Sage Green', 'Natural Linen Beige'];

  const resetFilters = () => {
    setSelectedCategory('');
    setSelectedCollection('');
    setSelectedSize('');
    setSelectedColor('');
    setPriceRange(10000);
    setSearchQuery('');
    setSortBy('featured');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header Banner */}
      <div className="bg-[#1E1714] text-[#FAF8F5] rounded-xl p-8 sm:p-12 text-center space-y-3 relative overflow-hidden">
        <div className="relative z-10 space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#D4AF37]">
            Crafted with Passion & Precision
          </span>
          <h1 className="text-3xl sm:text-5xl font-serif">Handcrafted Embroidery Shop</h1>
          <p className="text-xs sm:text-sm text-[#C2B2A3] max-w-xl mx-auto">
            Discover exquisite Kurtis, Zardozi Bridal Dupattas, Monogrammed Potlis, and Artisan Home Decor.
          </p>
        </div>
      </div>

      {/* Main Catalog Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Sidebar Filters */}
        <div className="space-y-6 bg-white p-6 rounded-lg border border-[#E8D8CE] h-fit">
          <div className="flex justify-between items-center pb-4 border-b border-[#E8D8CE]">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#2C221E] flex items-center gap-2">
              <Filter className="w-4 h-4 text-[#8C6D58]" /> Filter Catalog
            </h3>
            {(selectedCategory || selectedCollection || selectedSize || selectedColor || searchQuery) && (
              <button onClick={resetFilters} className="text-xs text-red-600 underline font-semibold">
                Clear All
              </button>
            )}
          </div>

          {/* Search Input */}
          <div>
            <label className="block text-[11px] uppercase font-semibold text-[#8C6D58] mb-1.5">
              Search Keywords
            </label>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Kurti, Zardozi, Silk..."
              className="w-full px-3 py-2 text-xs bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E] focus:outline-none focus:border-[#2C221E]"
            />
          </div>

          {/* Category Filter */}
          <div className="space-y-2">
            <label className="block text-[11px] uppercase font-semibold text-[#8C6D58]">
              Category
            </label>
            <div className="space-y-1">
              <button
                onClick={() => setSelectedCategory('')}
                className={`w-full text-left text-xs py-1 px-2 rounded ${
                  !selectedCategory ? 'bg-[#2C221E] text-white font-semibold' : 'text-[#68584E] hover:bg-[#F4EFEA]'
                }`}
              >
                All Categories
              </button>
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`w-full text-left text-xs py-1 px-2 rounded ${
                    selectedCategory === cat ? 'bg-[#2C221E] text-white font-semibold' : 'text-[#68584E] hover:bg-[#F4EFEA]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Size Filter */}
          <div className="space-y-2 pt-3 border-t border-[#E8D8CE]">
            <label className="block text-[11px] uppercase font-semibold text-[#8C6D58]">
              Size
            </label>
            <div className="flex flex-wrap gap-1.5">
              {sizes.map(size => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(selectedSize === size ? '' : size)}
                  className={`px-2.5 py-1 text-xs border rounded ${
                    selectedSize === size
                      ? 'bg-[#2C221E] text-white border-[#2C221E]'
                      : 'bg-[#FAF8F5] text-[#2C221E] border-[#D8C3B5] hover:border-[#2C221E]'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div className="space-y-2 pt-3 border-t border-[#E8D8CE]">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-[#8C6D58]">Max Price</span>
              <span className="text-[#2C221E]">₹{priceRange.toLocaleString('en-IN')}</span>
            </div>
            <input
              type="range"
              min="1000"
              max="15000"
              step="500"
              value={priceRange}
              onChange={(e) => setPriceRange(Number(e.target.value))}
              className="w-full accent-[#8C6D58]"
            />
          </div>

          {/* Custom Order Callout */}
          <div className="p-4 bg-[#F4EFEA] border border-[#E8D8CE] rounded text-center space-y-2">
            <Sparkles className="w-5 h-5 mx-auto text-[#8C6D58]" />
            <h4 className="text-xs font-bold text-[#2C221E]">Need a Custom Design?</h4>
            <p className="text-[11px] text-[#68584E]">Upload your artwork and get a tailored embroidery quote.</p>
            <button
              onClick={() => onNavigate('custom-embroidery')}
              className="w-full py-2 bg-[#8C6D58] hover:bg-[#2C221E] text-white text-[11px] font-bold uppercase tracking-wider rounded transition-colors"
            >
              Request Quote
            </button>
          </div>
        </div>

        {/* Product Grid & Controls */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* Top Control Bar */}
          <div className="flex flex-col sm:flex-row justify-between items-center bg-white p-4 rounded-lg border border-[#E8D8CE] gap-4">
            <span className="text-xs text-[#8C6D58] font-medium">
              Showing <strong>{products.length}</strong> handcrafted items
            </span>

            <div className="flex items-center gap-2">
              <label className="text-xs text-[#68584E] font-medium">Sort By:</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="text-xs bg-[#FAF8F5] border border-[#D8C3B5] px-3 py-1.5 rounded text-[#2C221E] focus:outline-none"
              >
                <option value="featured">Featured First</option>
                <option value="newest">Newest Arrivals</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>

          {/* Active Filter Chips */}
          {(selectedCategory || selectedSize || selectedColor || searchQuery) && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#8C6D58]">Active Filters:</span>
              {selectedCategory && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#2C221E] text-white text-xs rounded-full">
                  Category: {selectedCategory}
                  <X className="w-3 h-3 cursor-pointer" onClick={() => setSelectedCategory('')} />
                </span>
              )}
              {selectedSize && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#2C221E] text-white text-xs rounded-full">
                  Size: {selectedSize}
                  <X className="w-3 h-3 cursor-pointer" onClick={() => setSelectedSize('')} />
                </span>
              )}
              {searchQuery && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#2C221E] text-white text-xs rounded-full">
                  Search: "{searchQuery}"
                  <X className="w-3 h-3 cursor-pointer" onClick={() => setSearchQuery('')} />
                </span>
              )}
            </div>
          )}

          {/* Products Grid */}
          {loading ? (
            <div className="py-20 text-center text-xs text-[#8C6D58]">
              Loading Z Embroidery catalog...
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white p-12 rounded-lg border border-[#E8D8CE] text-center space-y-4">
              <h3 className="text-base font-serif text-[#2C221E]">No products match your selected filters</h3>
              <p className="text-xs text-[#8C6D58] max-w-sm mx-auto">
                Try resetting your filters or submit a custom embroidery request for a bespoke creation.
              </p>
              <button
                onClick={resetFilters}
                className="px-6 py-2.5 bg-[#8C6D58] text-white text-xs uppercase tracking-widest rounded-sm font-semibold hover:bg-[#2C221E]"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="group bg-white rounded-lg overflow-hidden border border-[#E8D8CE] hover:border-[#8C6D58] transition-all shadow-sm hover:shadow-md flex flex-col justify-between"
                >
                  <div className="relative overflow-hidden bg-[#F4EFEA] aspect-3/4">
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      referrerPolicy="no-referrer"
                    />

                    {/* Quick actions overlay */}
                    <div className="absolute inset-x-3 bottom-3 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                      <button
                        onClick={() => setSelectedProduct(product)}
                        className="flex-1 bg-white/90 hover:bg-white text-[#2C221E] text-[11px] font-bold uppercase tracking-wider py-2 rounded shadow flex items-center justify-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" /> Quick View
                      </button>
                    </div>

                    <button
                      onClick={() => toggleWishlist(product.id)}
                      className={`absolute top-3 right-3 p-2 rounded-full bg-white/80 hover:bg-white transition-colors ${
                        isInWishlist(product.id) ? 'text-red-600' : 'text-[#2C221E]'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isInWishlist(product.id) ? 'fill-current' : ''}`} />
                    </button>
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
                      >
                        <ShoppingBag className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>

      </div>

      <QuickViewModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onViewFullDetails={(slug) => onNavigate('product', slug)}
      />

    </div>
  );
};
