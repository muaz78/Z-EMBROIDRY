import React, { useState, useEffect } from 'react';
import { Package, Sparkles, User as UserIcon, LogOut, CheckCircle2, Clock, AlertCircle, Eye, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Order, CustomOrder } from '../types';
import { apiRequest } from '../services/apiClient';

interface AccountPageProps {
  onNavigate: (tab: string, param?: string) => void;
}

export const AccountPage: React.FC<AccountPageProps> = ({ onNavigate }) => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'orders' | 'custom' | 'profile'>('orders');
  
  const [orders, setOrders] = useState<Order[]>([]);
  const [customOrders, setCustomOrders] = useState<CustomOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    setLoading(true);
    Promise.all([
      apiRequest<Order[]>('/api/orders'),
      apiRequest<CustomOrder[]>('/api/custom-orders')
    ]).then(([ordData, custData]) => {
      setOrders(Array.isArray(ordData) ? ordData : []);
      setCustomOrders(Array.isArray(custData) ? custData : []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [user]);

  const handleRespondQuote = async (customOrderId: string, response: 'ACCEPTED' | 'DECLINED') => {
    try {
      await apiRequest(`/api/custom-orders/${customOrderId}/quote-response`, {
        method: 'POST',
        body: JSON.stringify({ response })
      });

      // Refresh custom orders
      const data = await apiRequest<CustomOrder[]>('/api/custom-orders');
      setCustomOrders(Array.isArray(data) ? data : []);
    } catch (err: any) {
      alert(err.message || 'Failed to submit quote response');
    }
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto py-20 px-4 text-center space-y-4">
        <UserIcon className="w-12 h-12 text-[#8C6D58] mx-auto opacity-50" />
        <h2 className="text-2xl font-serif text-[#2C221E]">Customer Login</h2>
        <p className="text-xs text-[#8C6D58]">Log in to track your orders, view custom embroidery quotes, and manage preferences.</p>
        <button
          onClick={() => onNavigate('home')}
          className="px-6 py-2 bg-[#2C221E] text-white text-xs font-bold uppercase rounded"
        >
          Return Home
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Top Banner */}
      <div className="bg-white p-6 sm:p-8 rounded-lg border border-[#E8D8CE] shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-[#1E1714] text-[#D4AF37] font-serif font-bold text-xl flex items-center justify-center">
            {user.name.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-serif text-[#2C221E] font-medium">{user.name}</h1>
              {user.role === 'ADMIN' && (
                <span className="px-2 py-0.5 bg-[#D4AF37] text-black text-[10px] font-bold uppercase rounded">
                  Studio Master / Admin
                </span>
              )}
            </div>
            <p className="text-xs text-[#8C6D58]">{user.email} • Member</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {user.role === 'ADMIN' && (
            <button
              onClick={() => onNavigate('admin-dashboard')}
              className="px-4 py-2 bg-[#2C221E] text-white text-xs font-bold uppercase tracking-wider rounded hover:bg-[#8C6D58]"
            >
              Open Admin Portal
            </button>
          )}
          <button
            onClick={logout}
            className="px-4 py-2 border border-red-200 text-red-600 text-xs font-bold uppercase tracking-wider rounded hover:bg-red-50 flex items-center gap-1"
          >
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#E8D8CE] gap-6 text-xs font-bold uppercase tracking-wider">
        <button
          onClick={() => setActiveTab('orders')}
          className={`pb-3 border-b-2 ${activeTab === 'orders' ? 'border-[#2C221E] text-[#2C221E]' : 'border-transparent text-[#8C6D58]'}`}
        >
          My Orders ({orders.length})
        </button>
        <button
          onClick={() => setActiveTab('custom')}
          className={`pb-3 border-b-2 ${activeTab === 'custom' ? 'border-[#2C221E] text-[#2C221E]' : 'border-transparent text-[#8C6D58]'}`}
        >
          Custom Requests & Quotes ({customOrders.length})
        </button>
      </div>

      {/* Tab Contents */}
      {loading ? (
        <div className="py-12 text-center text-xs text-[#8C6D58]">Loading your history...</div>
      ) : activeTab === 'orders' ? (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="bg-white p-12 rounded-lg border border-[#E8D8CE] text-center space-y-3">
              <Package className="w-10 h-10 text-[#8C6D58] mx-auto opacity-50" />
              <p className="text-xs text-[#8C6D58]">You have no previous standard store orders.</p>
              <button
                onClick={() => onNavigate('shop')}
                className="px-6 py-2 bg-[#2C221E] text-white text-xs uppercase font-bold rounded"
              >
                Browse Shop
              </button>
            </div>
          ) : (
            orders.map(ord => (
              <div key={ord.id} className="bg-white p-6 rounded-lg border border-[#E8D8CE] space-y-4 shadow-sm">
                <div className="flex justify-between items-center text-xs border-b border-[#E8D8CE] pb-3">
                  <div>
                    <span className="font-bold text-[#2C221E]">{ord.orderNumber}</span>
                    <span className="text-[#8C6D58] ml-3">{new Date(ord.createdAt).toLocaleDateString()}</span>
                  </div>
                  <span className="px-3 py-1 bg-[#F4EFEA] text-[#2C221E] font-bold uppercase rounded-full text-[10px]">
                    {ord.status}
                  </span>
                </div>

                <div className="space-y-2">
                  {ord.items.map((item, i) => (
                    <div key={i} className="flex justify-between items-center text-xs">
                      <div className="flex items-center gap-3">
                        <img src={item.image} alt="" className="w-10 h-12 object-cover rounded bg-[#FAF8F5]" />
                        <div>
                          <p className="font-semibold text-[#2C221E]">{item.productName}</p>
                          <p className="text-[10px] text-[#8C6D58]">Qty: {item.quantity} | Size: {item.size}</p>
                        </div>
                      </div>
                      <span className="font-bold text-[#2C221E]">₹{item.unitPrice.toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between items-center pt-3 border-t border-[#E8D8CE] text-xs">
                  <span className="text-[#8C6D58]">Total Amount: <strong>₹{ord.totalAmount.toLocaleString('en-IN')}</strong></span>
                  <button
                    onClick={() => onNavigate('track', ord.orderNumber)}
                    className="text-[#2C221E] font-bold underline"
                  >
                    Track Order Status
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        /* Custom Orders Tab */
        <div className="space-y-4">
          {customOrders.length === 0 ? (
            <div className="bg-white p-12 rounded-lg border border-[#E8D8CE] text-center space-y-3">
              <Sparkles className="w-10 h-10 text-[#8C6D58] mx-auto opacity-50" />
              <p className="text-xs text-[#8C6D58]">You have no custom embroidery requests submitted.</p>
              <button
                onClick={() => onNavigate('custom-embroidery')}
                className="px-6 py-2 bg-[#2C221E] text-white text-xs uppercase font-bold rounded"
              >
                Request Custom Embroidery
              </button>
            </div>
          ) : (
            customOrders.map(cust => (
              <div key={cust.id} className="bg-white p-6 rounded-lg border border-[#E8D8CE] space-y-4 shadow-sm">
                <div className="flex justify-between items-center text-xs border-b border-[#E8D8CE] pb-3">
                  <div>
                    <span className="font-mono font-bold text-[#2C221E]">{cust.requestCode}</span>
                    <span className="text-[#8C6D58] ml-3">{cust.itemType} ({cust.fabricType})</span>
                  </div>
                  <span className="px-3 py-1 bg-[#2C221E] text-white font-bold uppercase rounded-full text-[10px]">
                    {cust.status.replace('_', ' ')}
                  </span>
                </div>

                {/* Quotation Review & Action */}
                {cust.status === 'QUOTATION_SENT' && cust.quote && (
                  <div className="p-4 bg-[#F4EFEA] border border-[#D4AF37] rounded-lg space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#2C221E]">
                      <Sparkles className="w-4 h-4 text-[#D4AF37]" /> Quotation Received: ₹{cust.quote.totalAmount.toLocaleString('en-IN')}
                    </div>
                    <p className="text-xs text-[#68584E]">{cust.quote.breakdownNotes}</p>

                    <div className="flex gap-3 pt-2">
                      <button
                        onClick={() => handleRespondQuote(cust.id, 'ACCEPTED')}
                        className="px-5 py-2 bg-green-700 hover:bg-green-800 text-white text-xs font-bold uppercase rounded"
                      >
                        Accept Quote & Approve Production
                      </button>
                      <button
                        onClick={() => handleRespondQuote(cust.id, 'DECLINED')}
                        className="px-4 py-2 border border-red-300 text-red-600 text-xs font-bold uppercase rounded hover:bg-red-50"
                      >
                        Decline Quote
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex justify-between items-center text-xs">
                  <span className="text-[#8C6D58]">Budget Target: {cust.budgetRange}</span>
                  <button
                    onClick={() => onNavigate('track', cust.requestCode)}
                    className="text-[#2C221E] font-bold underline"
                  >
                    Track Progress
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

    </div>
  );
};
