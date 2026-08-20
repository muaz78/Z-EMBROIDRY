import React, { useState } from 'react';
import { Search, ShoppingBag, Heart, User, Menu, X, Sparkles, ChevronRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { ZEmbroideryLogo } from './ZEmbroideryLogo';

interface NavbarProps {
  onOpenSearch: () => void;
  activeTab: string;
  setActiveTab?: (tab: string, param?: string) => void;
  onNavigate?: (tab: string, param?: string) => void;
  onOpenCart?: () => void;
  announcementText?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenSearch,
  activeTab,
  setActiveTab,
  onNavigate,
  onOpenCart,
  announcementText = "Complimentary Express Shipping across India on orders over ₹2,999 | Code: ZFIRST10"
}) => {
  const { setIsCartOpen, totalItemsCount } = useCart();
  const { wishlistIds } = useWishlist();
  const { user, isAdmin } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'shop', label: 'Shop' },
    { id: 'collections', label: 'Collections' },
    { id: 'custom-embroidery', label: 'Custom Embroidery', highlight: true },
    { id: 'gallery', label: 'Gallery' },
    { id: 'about', label: 'About Us' },
    { id: 'contact', label: 'Contact' },
  ];

  const handleNavClick = (id: string, param?: string) => {
    if (onNavigate) {
      onNavigate(id, param);
    } else if (setActiveTab) {
      setActiveTab(id, param);
    }
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#E8D8CE]/50 transition-all">
      {/* Announcement Bar */}
      {announcementText && (
        <div className="bg-[#2C221E] text-[#FAF8F5] text-[11px] py-1.5 px-4 text-center font-medium tracking-wider uppercase flex items-center justify-center gap-2">
          <Sparkles className="w-3 h-3 text-[#D4AF37]" />
          <span>{announcementText}</span>
        </div>
      )}

      {/* Main Navbar Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Left: Mobile hamburger */}
          <div className="flex items-center lg:hidden">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 -ml-2 text-[#2C221E] hover:text-[#8C6D58] flex items-center gap-1.5 focus:outline-none"
              aria-label="Open navigation menu"
            >
              <Menu className="w-6 h-6" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#2C221E] hidden sm:inline">Menu</span>
            </button>
          </div>

          {/* Brand Logo */}
          <div className="flex-1 lg:flex-none flex items-center justify-center lg:justify-start gap-2.5 cursor-pointer" onClick={() => handleNavClick('home')}>
            <ZEmbroideryLogo size={46} />
            <div className="text-left">
              <span className="text-lg sm:text-xl lg:text-2xl font-serif tracking-tight text-[#2C221E] font-bold block whitespace-nowrap leading-none">
                Z EMBROIDERY
              </span>
              <span className="block text-[8px] sm:text-[9px] uppercase tracking-[0.22em] text-[#8C6D58] font-semibold mt-0.5">
                Handcrafted Luxury
              </span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-8">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={`text-xs uppercase tracking-widest font-medium transition-colors relative py-1 ${
                  activeTab === link.id
                    ? 'text-[#2C221E] font-semibold'
                    : 'text-[#68584E] hover:text-[#2C221E]'
                } ${link.highlight ? 'text-[#8C6D58] font-semibold' : ''}`}
              >
                {link.label}
                {activeTab === link.id && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#8C6D58] rounded-full" />
                )}
              </button>
            ))}
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center space-x-1 sm:space-x-4">
            <button
              onClick={onOpenSearch}
              className="p-2 text-[#2C221E] hover:text-[#8C6D58] transition-colors"
              title="Search store"
            >
              <Search className="w-5 h-5" />
            </button>

            <button
              onClick={() => handleNavClick('account')}
              className="p-2 text-[#2C221E] hover:text-[#8C6D58] transition-colors relative hidden sm:block"
              title={user ? `Account (${user.name})` : "Account Login"}
            >
              <User className="w-5 h-5" />
              {isAdmin && (
                <span className="absolute -top-1 -right-1 bg-[#8C6D58] text-[9px] text-white font-bold px-1 rounded">
                  ADMIN
                </span>
              )}
            </button>

            <button
              onClick={() => handleNavClick('account')}
              className="p-2 text-[#2C221E] hover:text-[#8C6D58] transition-colors relative hidden sm:block"
              title="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlistIds.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#8C6D58] text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {wishlistIds.length}
                </span>
              )}
            </button>

            <button
              onClick={() => onOpenCart ? onOpenCart() : setIsCartOpen(true)}
              className="p-1.5 sm:p-2 text-[#2C221E] hover:text-[#8C6D58] transition-colors relative flex items-center gap-1 bg-[#F4EFEA] hover:bg-[#E8D8CE] px-2.5 sm:px-3 py-1.5 rounded-full"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="text-xs font-semibold text-[#2C221E]">{totalItemsCount}</span>
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Sidebar Menu Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
          
          <div className="relative w-4/5 max-w-sm bg-[#FAF8F5] h-full shadow-2xl flex flex-col p-6 z-10 overflow-y-auto">
            <div className="flex items-center justify-between pb-6 border-b border-[#E8D8CE]">
              <div className="flex items-center gap-3">
                <ZEmbroideryLogo size={42} />
                <div>
                  <span className="text-lg font-serif tracking-tight text-[#2C221E] font-bold block">Z EMBROIDERY</span>
                  <span className="block text-[8px] uppercase tracking-widest text-[#8C6D58] font-semibold">Handcrafted Luxury</span>
                </div>
              </div>
              <button onClick={() => setMobileMenuOpen(false)} className="p-2 text-[#2C221E] hover:text-[#8C6D58]">
                <X className="w-6 h-6" />
              </button>
            </div>

            <nav className="flex-1 py-6 space-y-3">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => handleNavClick(link.id)}
                  className={`w-full flex items-center justify-between py-2 text-left text-sm uppercase tracking-wider font-medium ${
                    activeTab === link.id ? 'text-[#8C6D58] font-bold' : 'text-[#2C221E]'
                  } ${link.highlight ? 'bg-[#F4EFEA] px-3 py-2 rounded-lg text-[#8C6D58] font-bold' : ''}`}
                >
                  <span>{link.label}</span>
                  <ChevronRight className="w-4 h-4 opacity-40" />
                </button>
              ))}

              <div className="pt-4 border-t border-[#E8D8CE] space-y-1">
                <button
                  onClick={() => handleNavClick('account')}
                  className="w-full flex items-center justify-between py-2 text-left text-xs uppercase tracking-wider text-[#68584E] font-semibold"
                >
                  <span className="flex items-center gap-2"><User className="w-4 h-4" /> {user ? `My Account (${user.name})` : 'Sign In / Account'}</span>
                  <ChevronRight className="w-4 h-4 opacity-40" />
                </button>

                <button
                  onClick={() => handleNavClick('account')}
                  className="w-full flex items-center justify-between py-2 text-left text-xs uppercase tracking-wider text-[#68584E] font-semibold"
                >
                  <span className="flex items-center gap-2">
                    <Heart className="w-4 h-4" /> Saved Wishlist
                    {wishlistIds.length > 0 && (
                      <span className="bg-[#8C6D58] text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                        {wishlistIds.length}
                      </span>
                    )}
                  </span>
                  <ChevronRight className="w-4 h-4 opacity-40" />
                </button>

                <button
                  onClick={() => handleNavClick('track')}
                  className="w-full flex items-center justify-between py-2 text-left text-xs uppercase tracking-wider text-[#68584E] font-semibold"
                >
                  <span>Track Order Status</span>
                  <ChevronRight className="w-4 h-4 opacity-40" />
                </button>

                {isAdmin && (
                  <button
                    onClick={() => handleNavClick('admin-dashboard')}
                    className="w-full text-left py-2.5 px-3 bg-[#2C221E] text-[#D4AF37] font-bold text-xs uppercase tracking-wider rounded-lg mt-3 flex items-center justify-between shadow"
                  >
                    <span>Admin Master Control</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </nav>

            <div className="pt-6 border-t border-[#E8D8CE] text-xs text-[#8C6D58] text-center">
              <p className="font-serif italic">Stitching Elegance, Wearing Art</p>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
