import React, { useState, useEffect } from 'react';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';

import { WelcomeScreen } from './components/WelcomeScreen';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { SearchModal } from './components/SearchModal';
import { WhatsAppButton } from './components/WhatsAppButton';

import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CustomEmbroideryPage } from './pages/CustomEmbroideryPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { TrackOrderPage } from './pages/TrackOrderPage';
import { CollectionsPage } from './pages/CollectionsPage';
import { GalleryPage } from './pages/GalleryPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { AccountPage } from './pages/AccountPage';
import { CustomOrderPolicyPage } from './pages/CustomOrderPolicyPage';

import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminProducts } from './pages/admin/AdminProducts';
import { AdminOrders } from './pages/admin/AdminOrders';
import { AdminCustomOrders } from './pages/admin/AdminCustomOrders';
import { AdminCollections } from './pages/admin/AdminCollections';
import { AdminGallery } from './pages/admin/AdminGallery';
import { AdminReviews } from './pages/admin/AdminReviews';
import { AdminCoupons } from './pages/admin/AdminCoupons';
import { AdminSettings } from './pages/admin/AdminSettings';
import { AdminCustomers } from './pages/admin/AdminCustomers';
import { AdminInventory } from './pages/admin/AdminInventory';
import { AdminCMS } from './pages/admin/AdminCMS';

import { LayoutDashboard, Package, Sparkles, ShoppingBag, Eye, DollarSign, Settings, ArrowLeft } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>(() => {
  const path = window.location.pathname;

  if (path === '/admin' || path === '/admin/') {
    return 'admin-dashboard';
  }

  if (path === '/admin/products') {
    return 'admin-products';
  }

  if (path === '/admin/orders') {
    return 'admin-orders';
  }

  if (path === '/admin/custom-orders') {
    return 'admin-custom';
  }

  if (path === '/admin/coupons') {
    return 'admin-coupons';
  }

  if (path === '/admin/customers') {
    return 'admin-customers';
  }

  if (path === '/admin/inventory') {
    return 'admin-inventory';
  }

  if (path === '/admin/cms') {
    return 'admin-cms';
  }

  return 'home';
});
  const [routeParam, setRouteParam] = useState<string | undefined>(undefined);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Scroll to top on page navigation
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab, routeParam]);

  const handleNavigate = (tab: string, param?: string) => {
    setActiveTab(tab);
    setRouteParam(param);
  };

  const isAdminRoute = activeTab.startsWith('admin-');

  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <div className="min-h-screen bg-[#FAF8F5] text-[#2C221E] font-sans flex flex-col selection:bg-[#D4AF37] selection:text-black">
            
            {/* Welcome intro modal for first time users */}
            <WelcomeScreen
              onExplore={() => handleNavigate('shop')}
              onCustom={() => handleNavigate('custom-embroidery')}
              onSkip={() => {}}
            />

            {/* Navbar */}
            <Navbar
              activeTab={activeTab}
              onNavigate={handleNavigate}
              onOpenCart={() => setIsCartOpen(true)}
              onOpenSearch={() => setIsSearchOpen(true)}
            />

            {/* Admin Header Sub-Bar if in Admin Portal */}
            {isAdminRoute && (
              <div className="bg-[#1E1714] text-white border-b border-[#D4AF37]/30 py-3 px-4 sm:px-8">
                <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleNavigate('account')}
                      className="text-xs text-[#D4AF37] hover:underline flex items-center gap-1 font-bold"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" /> Back to Account
                    </button>
                    <span className="text-gray-500">•</span>
                    <span className="text-xs uppercase font-bold tracking-widest text-white">
                      Studio Admin Master Control
                    </span>
                  </div>

                  {/* Admin Nav Pills */}
                  <div className="flex flex-wrap gap-1 text-[11px] font-bold">
                    <button
                      onClick={() => handleNavigate('admin-dashboard')}
                      className={`px-3 py-1 rounded transition-colors ${activeTab === 'admin-dashboard' ? 'bg-[#D4AF37] text-black' : 'text-gray-300 hover:text-white'}`}
                    >
                      Dashboard
                    </button>
                    <button
                      onClick={() => handleNavigate('admin-products')}
                      className={`px-3 py-1 rounded transition-colors ${activeTab === 'admin-products' ? 'bg-[#D4AF37] text-black' : 'text-gray-300 hover:text-white'}`}
                    >
                      Products
                    </button>
                    <button
                      onClick={() => handleNavigate('admin-custom')}
                      className={`px-3 py-1 rounded transition-colors ${activeTab === 'admin-custom' ? 'bg-[#D4AF37] text-black' : 'text-gray-300 hover:text-white'}`}
                    >
                      Custom Quotes
                    </button>
                    <button
                      onClick={() => handleNavigate('admin-orders')}
                      className={`px-3 py-1 rounded transition-colors ${activeTab === 'admin-orders' ? 'bg-[#D4AF37] text-black' : 'text-gray-300 hover:text-white'}`}
                    >
                      Store Orders
                    </button>
                    <button
                      onClick={() => handleNavigate('admin-coupons')}
                      className={`px-3 py-1 rounded transition-colors ${activeTab === 'admin-coupons' ? 'bg-[#D4AF37] text-black' : 'text-gray-300 hover:text-white'}`}
                    >
                      Coupons
                    </button>
                    <button
                      onClick={() => handleNavigate('admin-customers')}
                      className={`px-3 py-1 rounded transition-colors ${activeTab === 'admin-customers' ? 'bg-[#D4AF37] text-black' : 'text-gray-300 hover:text-white'}`}
                    >
                      CRM
                    </button>
                    <button
                      onClick={() => handleNavigate('admin-inventory')}
                      className={`px-3 py-1 rounded transition-colors ${activeTab === 'admin-inventory' ? 'bg-[#D4AF37] text-black' : 'text-gray-300 hover:text-white'}`}
                    >
                      Inventory
                    </button>
                    <button
                      onClick={() => handleNavigate('admin-cms')}
                      className={`px-3 py-1 rounded transition-colors ${activeTab === 'admin-cms' ? 'bg-[#D4AF37] text-black' : 'text-gray-300 hover:text-white'}`}
                    >
                      CMS & Media
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Main Content View Switcher */}
            <main className="flex-1">
              {activeTab === 'home' && <HomePage onNavigate={handleNavigate} />}
              {activeTab === 'shop' && <ShopPage initialCategory={routeParam} onNavigate={handleNavigate} />}
              {activeTab === 'product' && <ProductDetailPage slug={routeParam || ''} onNavigate={handleNavigate} />}
              {activeTab === 'custom-embroidery' && <CustomEmbroideryPage onNavigate={handleNavigate} />}
              {activeTab === 'checkout' && <CheckoutPage onNavigate={handleNavigate} />}
              {activeTab === 'track' && <TrackOrderPage initialCode={routeParam} onNavigate={handleNavigate} />}
              {activeTab === 'collections' && <CollectionsPage onNavigate={handleNavigate} />}
              {activeTab === 'gallery' && <GalleryPage onNavigate={handleNavigate} />}
              {activeTab === 'about' && <AboutPage onNavigate={handleNavigate} />}
              {activeTab === 'contact' && <ContactPage />}
              {activeTab === 'account' && <AccountPage onNavigate={handleNavigate} />}
              {activeTab === 'policy' && <CustomOrderPolicyPage onNavigate={handleNavigate} />}

              {/* Admin Portal Views */}
              {activeTab === 'admin-dashboard' && (
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                  <AdminDashboard onNavigateAdmin={handleNavigate} />
                </div>
              )}
              {activeTab === 'admin-products' && (
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                  <AdminProducts />
                </div>
              )}
              {activeTab === 'admin-orders' && (
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                  <AdminOrders />
                </div>
              )}
              {activeTab === 'admin-custom' && (
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                  <AdminCustomOrders />
                </div>
              )}
              {activeTab === 'admin-collections' && (
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                  <AdminCollections />
                </div>
              )}
              {activeTab === 'admin-gallery' && (
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                  <AdminGallery />
                </div>
              )}
              {activeTab === 'admin-reviews' && (
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                  <AdminReviews />
                </div>
              )}
              {activeTab === 'admin-coupons' && (
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                  <AdminCoupons />
                </div>
              )}
              {activeTab === 'admin-settings' && (
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                  <AdminSettings />
                </div>
              )}
              {activeTab === 'admin-customers' && (
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                  <AdminCustomers />
                </div>
              )}
              {activeTab === 'admin-inventory' && (
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                  <AdminInventory />
                </div>
              )}
              {activeTab === 'admin-cms' && (
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                  <AdminCMS />
                </div>
              )}
            </main>

            {/* Global Slide-out Cart Drawer */}
            <CartDrawer
              isOpen={isCartOpen}
              onClose={() => setIsCartOpen(false)}
              onNavigate={handleNavigate}
            />

            {/* Global Search Modal */}
            <SearchModal
              isOpen={isSearchOpen}
              onClose={() => setIsSearchOpen(false)}
              onNavigate={handleNavigate}
            />

            {/* Floating WhatsApp Quick Consultation Button */}
            <WhatsAppButton />

            {/* Footer */}
            <Footer onNavigate={handleNavigate} />

          </div>
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  );
}
