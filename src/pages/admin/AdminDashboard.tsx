import React, { useState, useEffect } from 'react';
import { Package, Sparkles, DollarSign, Users, ShoppingBag, Eye, TrendingUp, AlertCircle, ArrowUpRight } from 'lucide-react';
import { apiRequest } from '../../services/apiClient';

interface AdminDashboardProps {
  onNavigateAdmin: (tab: string, param?: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigateAdmin }) => {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest('/api/analytics')
      .then(data => {
        setAnalytics(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="py-20 text-center text-xs text-[#8C6D58]">Loading Studio Metrics...</div>;
  }

  return (
    <div className="space-y-8">
      
      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        <div className="bg-white p-6 rounded-lg border border-[#E8D8CE] space-y-2 shadow-sm">
          <div className="flex justify-between items-center text-[#8C6D58]">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Sales Revenue</span>
            <DollarSign className="w-4 h-4 text-[#D4AF37]" />
          </div>
          <p className="text-2xl font-serif font-bold text-[#2C221E]">
            ₹{analytics?.totalRevenue?.toLocaleString('en-IN') || 0}
          </p>
          <span className="text-[10px] text-green-700 font-bold flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> +18% this month
          </span>
        </div>

        <div className="bg-white p-6 rounded-lg border border-[#E8D8CE] space-y-2 shadow-sm">
          <div className="flex justify-between items-center text-[#8C6D58]">
            <span className="text-[11px] font-bold uppercase tracking-wider">Store Orders</span>
            <ShoppingBag className="w-4 h-4 text-[#8C6D58]" />
          </div>
          <p className="text-2xl font-serif font-bold text-[#2C221E]">
            {analytics?.totalOrders || 0}
          </p>
          <span className="text-[10px] text-[#8C6D58]">
            {analytics?.pendingOrdersCount || 0} pending fulfillment
          </span>
        </div>

        <div className="bg-white p-6 rounded-lg border border-[#E8D8CE] space-y-2 shadow-sm">
          <div className="flex justify-between items-center text-[#8C6D58]">
            <span className="text-[11px] font-bold uppercase tracking-wider">Bespoke Custom Requests</span>
            <Sparkles className="w-4 h-4 text-[#D4AF37]" />
          </div>
          <p className="text-2xl font-serif font-bold text-[#2C221E]">
            {analytics?.totalCustomOrders || 0}
          </p>
          <span className="text-[10px] text-amber-700 font-bold">
            {analytics?.pendingCustomCount || 0} pending quote review
          </span>
        </div>

        <div className="bg-white p-6 rounded-lg border border-[#E8D8CE] space-y-2 shadow-sm">
          <div className="flex justify-between items-center text-[#8C6D58]">
            <span className="text-[11px] font-bold uppercase tracking-wider">Active Catalog Products</span>
            <Package className="w-4 h-4 text-[#8C6D58]" />
          </div>
          <p className="text-2xl font-serif font-bold text-[#2C221E]">
            {analytics?.productCount || 0}
          </p>
          <span className="text-[10px] text-[#8C6D58]">In stock & published</span>
        </div>

      </div>

      {/* Quick Action Banner for Custom Requests */}
      {(analytics?.pendingCustomCount || 0) > 0 && (
        <div className="bg-[#1E1714] text-[#FAF8F5] p-6 rounded-lg border border-[#D4AF37] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#D4AF37] tracking-widest flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" /> Action Required
            </span>
            <h3 className="text-base font-serif font-medium">
              You have {analytics.pendingCustomCount} custom embroidery requests awaiting quotation!
            </h3>
            <p className="text-xs text-[#C2B2A3]">
              Review reference artwork images and generate itemized cost estimates for patrons.
            </p>
          </div>
          <button
            onClick={() => onNavigateAdmin('admin-custom')}
            className="px-6 py-2.5 bg-[#D4AF37] hover:bg-white text-black text-xs font-bold uppercase tracking-wider rounded transition-colors flex-shrink-0"
          >
            Review Custom Requests
          </button>
        </div>
      )}

      {/* Grid for Recent Orders & Quick Shortcuts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Recent Orders */}
        <div className="bg-white p-6 rounded-lg border border-[#E8D8CE] space-y-4 shadow-sm">
          <div className="flex justify-between items-center border-b border-[#E8D8CE] pb-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#2C221E]">
              Recent Standard Orders
            </h3>
            <button
              onClick={() => onNavigateAdmin('admin-orders')}
              className="text-xs text-[#8C6D58] font-bold underline flex items-center gap-1"
            >
              View All <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {analytics?.recentOrders?.map((ord: any) => (
              <div key={ord.id} className="flex justify-between items-center p-3 bg-[#FAF8F5] rounded border border-[#E8D8CE] text-xs">
                <div>
                  <p className="font-bold text-[#2C221E]">{ord.orderNumber}</p>
                  <p className="text-[10px] text-[#8C6D58]">{ord.shippingAddress.fullName}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-[#2C221E]">₹{ord.totalAmount.toLocaleString('en-IN')}</p>
                  <span className="text-[10px] font-bold text-[#8C6D58] uppercase">{ord.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Management Navigation */}
        <div className="bg-white p-6 rounded-lg border border-[#E8D8CE] space-y-4 shadow-sm">
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#2C221E] border-b border-[#E8D8CE] pb-3">
            Studio Management Shortcuts
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => onNavigateAdmin('admin-products')}
              className="p-4 bg-[#FAF8F5] hover:bg-[#2C221E] hover:text-white border border-[#D8C3B5] rounded text-left space-y-1 transition-colors group"
            >
              <Package className="w-5 h-5 text-[#8C6D58] group-hover:text-[#D4AF37]" />
              <p className="text-xs font-bold uppercase">Products Catalog</p>
              <p className="text-[10px] text-[#8C6D58] group-hover:text-gray-300">Add, edit prices & stock</p>
            </button>

            <button
              onClick={() => onNavigateAdmin('admin-custom')}
              className="p-4 bg-[#FAF8F5] hover:bg-[#2C221E] hover:text-white border border-[#D8C3B5] rounded text-left space-y-1 transition-colors group"
            >
              <Sparkles className="w-5 h-5 text-[#D4AF37]" />
              <p className="text-xs font-bold uppercase">Custom Embroidery</p>
              <p className="text-[10px] text-[#8C6D58] group-hover:text-gray-300">Generate quotes & specs</p>
            </button>

            <button
              onClick={() => onNavigateAdmin('admin-collections')}
              className="p-4 bg-[#FAF8F5] hover:bg-[#2C221E] hover:text-white border border-[#D8C3B5] rounded text-left space-y-1 transition-colors group"
            >
              <Eye className="w-5 h-5 text-[#8C6D58] group-hover:text-[#D4AF37]" />
              <p className="text-xs font-bold uppercase">Collections</p>
              <p className="text-[10px] text-[#8C6D58] group-hover:text-gray-300">Curate seasonal edits</p>
            </button>

            <button
              onClick={() => onNavigateAdmin('admin-coupons')}
              className="p-4 bg-[#FAF8F5] hover:bg-[#2C221E] hover:text-white border border-[#D8C3B5] rounded text-left space-y-1 transition-colors group"
            >
              <DollarSign className="w-5 h-5 text-[#8C6D58] group-hover:text-[#D4AF37]" />
              <p className="text-xs font-bold uppercase">Discount Coupons</p>
              <p className="text-[10px] text-[#8C6D58] group-hover:text-gray-300">Create promo offers</p>
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};
