import React, { useState, useEffect } from 'react';
import { Search, Package, Clock, CheckCircle2, Truck, Sparkles, MessageCircle, AlertCircle } from 'lucide-react';
import { Order, CustomOrder } from '../types';

interface TrackOrderPageProps {
  initialCode?: string;
  onNavigate: (tab: string, param?: string) => void;
}

export const TrackOrderPage: React.FC<TrackOrderPageProps> = ({ initialCode, onNavigate }) => {
  const [searchCode, setSearchCode] = useState(initialCode || '');
  const [order, setOrder] = useState<Order | null>(null);
  const [customOrder, setCustomOrder] = useState<CustomOrder | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchStatus = (code: string) => {
    if (!code.trim()) return;
    setLoading(true);
    setSearched(true);
    setErrorMsg('');
    setOrder(null);
    setCustomOrder(null);

    fetch(`/api/track/${encodeURIComponent(code.trim())}`)
      .then(res => res.json())
      .then(data => {
        if (data.type === 'STANDARD_ORDER') {
          setOrder(data.order);
        } else if (data.type === 'CUSTOM_ORDER') {
          setCustomOrder(data.customOrder);
        } else {
          setErrorMsg('No order or custom request found with this code. Please check your tracking ID.');
        }
        setLoading(false);
      })
      .catch(() => {
        setErrorMsg('Could not retrieve status. Please try again.');
        setLoading(false);
      });
  };

  useEffect(() => {
    if (initialCode) {
      fetchStatus(initialCode);
    }
  }, [initialCode]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchStatus(searchCode);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Search Header */}
      <div className="bg-[#1E1714] text-[#FAF8F5] p-8 sm:p-12 rounded-xl text-center space-y-4 shadow-xl border border-[#D4AF37]/30">
        <span className="text-[10px] uppercase font-bold tracking-widest text-[#D4AF37]">
          Live Studio Tracking Portal
        </span>
        <h1 className="text-3xl sm:text-4xl font-serif">Track Your Embroidery Journey</h1>
        <p className="text-xs sm:text-sm text-[#C2B2A3] max-w-lg mx-auto">
          Enter your Order Number (e.g. ORD-2026-894123) or Custom Request Code (e.g. ZC-2026-894123).
        </p>

        <form onSubmit={handleSearch} className="flex max-w-md mx-auto pt-2">
          <input
            type="text"
            required
            value={searchCode}
            onChange={(e) => setSearchCode(e.target.value)}
            placeholder="Enter ORD-XXXXXX or ZC-XXXXXX"
            className="flex-1 px-4 py-3 text-xs bg-white text-[#2C221E] rounded-l focus:outline-none font-mono"
          />
          <button
            type="submit"
            className="px-6 py-3 bg-[#8C6D58] hover:bg-[#D4AF37] text-white text-xs font-bold uppercase tracking-widest rounded-r transition-colors flex items-center gap-1"
          >
            <Search className="w-4 h-4" /> Track
          </button>
        </form>
      </div>

      {loading && (
        <div className="py-12 text-center text-xs text-[#8C6D58]">
          Checking artisan logs & transit details...
        </div>
      )}

      {errorMsg && (
        <div className="bg-red-50 border border-red-200 p-4 rounded text-center text-xs text-red-700 font-medium flex items-center justify-center gap-2">
          <AlertCircle className="w-4 h-4" /> {errorMsg}
        </div>
      )}

      {/* Standard Order Track Display */}
      {order && (
        <div className="bg-white p-6 sm:p-8 rounded-lg border border-[#E8D8CE] shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-[#E8D8CE] pb-4 gap-2">
            <div>
              <span className="text-[10px] uppercase font-bold text-[#8C6D58]">Standard Order</span>
              <h2 className="text-lg font-serif text-[#2C221E] font-bold">{order.orderNumber}</h2>
              <p className="text-xs text-[#68584E]">Placed on {new Date(order.createdAt).toLocaleDateString()}</p>
            </div>
            <span className="px-3 py-1 bg-[#F4EFEA] border border-[#E8D8CE] text-[#2C221E] text-xs font-bold rounded-full uppercase">
              Status: {order.status}
            </span>
          </div>

          {/* Visual Progress Timeline */}
          <div className="py-4">
            <div className="grid grid-cols-4 gap-2 text-center">
              {[
                { label: 'Order Received', done: true },
                { label: 'Quality Audit', done: ['PROCESSING', 'SHIPPED', 'DELIVERED'].includes(order.status) },
                { label: 'In Transit', done: ['SHIPPED', 'DELIVERED'].includes(order.status) },
                { label: 'Delivered', done: order.status === 'DELIVERED' }
              ].map((st, i) => (
                <div key={i} className="space-y-2">
                  <div className={`w-8 h-8 mx-auto rounded-full flex items-center justify-center text-xs font-bold ${
                    st.done ? 'bg-[#2C221E] text-white' : 'bg-gray-200 text-gray-500'
                  }`}>
                    {st.done ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
                  </div>
                  <p className="text-[11px] font-medium text-[#2C221E]">{st.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Items Purchased */}
          <div className="border-t border-[#E8D8CE] pt-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#8C6D58]">Ordered Products</h3>
            <div className="space-y-2">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex items-center gap-3 bg-[#FAF8F5] p-3 rounded border border-[#E8D8CE]">
                  <img src={item.image} alt="" className="w-12 h-14 object-cover rounded" />
                  <div className="flex-1 text-xs">
                    <p className="font-semibold text-[#2C221E]">{item.productName}</p>
                    <p className="text-[#8C6D58]">Size: {item.size} | Color: {item.color}</p>
                  </div>
                  <p className="text-xs font-bold text-[#2C221E]">₹{item.unitPrice.toLocaleString('en-IN')}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#FAF8F5] p-4 rounded text-xs text-[#68584E] flex justify-between items-center border border-[#E8D8CE]">
            <span>Shipping Address: {order.shippingAddress.streetAddress}, {order.shippingAddress.city}</span>
            <span className="font-bold text-[#2C221E]">Total: ₹{order.totalAmount.toLocaleString('en-IN')}</span>
          </div>
        </div>
      )}

      {/* Custom Order Track Display */}
      {customOrder && (
        <div className="bg-white p-6 sm:p-8 rounded-lg border border-[#E8D8CE] shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-[#E8D8CE] pb-4 gap-2">
            <div>
              <span className="text-[10px] uppercase font-bold text-[#D4AF37]">Bespoke Custom Request</span>
              <h2 className="text-lg font-serif text-[#2C221E] font-bold">{customOrder.requestCode}</h2>
              <p className="text-xs text-[#68584E]">Requested by {customOrder.customerName} on {new Date(customOrder.createdAt).toLocaleDateString()}</p>
            </div>
            <span className="px-3 py-1 bg-[#2C221E] text-white text-xs font-bold rounded-full uppercase">
              {customOrder.status.replace('_', ' ')}
            </span>
          </div>

          {/* Custom Order Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-[#FAF8F5] p-4 rounded border border-[#E8D8CE]">
            <div>
              <p><strong className="text-[#2C221E]">Item Type:</strong> {customOrder.itemType}</p>
              <p><strong className="text-[#2C221E]">Fabric:</strong> {customOrder.fabricType} ({customOrder.fabricColor})</p>
              <p><strong className="text-[#2C221E]">Technique:</strong> {customOrder.embroideryTechnique}</p>
            </div>
            <div>
              <p><strong className="text-[#2C221E]">Target Budget:</strong> {customOrder.budgetRange}</p>
              <p><strong className="text-[#2C221E]">Estimated Completion:</strong> {customOrder.estimatedCompletion || 'In Review'}</p>
            </div>
          </div>

          {/* Quotation Status banner */}
          {customOrder.status === 'QUOTATION_SENT' && customOrder.quote && (
            <div className="bg-[#F4EFEA] p-4 rounded-lg border border-[#D4AF37] space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#2C221E]">
                <Sparkles className="w-4 h-4 text-[#D4AF37]" /> Your Custom Quote is Ready!
              </div>
              <p className="text-xs text-[#68584E]">{customOrder.quote.breakdownNotes}</p>
              <div className="flex justify-between items-center text-sm font-bold text-[#2C221E] pt-2 border-t border-[#D8C3B5]">
                <span>Total Quotation Amount:</span>
                <span>₹{customOrder.quote.totalAmount.toLocaleString('en-IN')}</span>
              </div>
              <p className="text-[11px] text-[#8C6D58]">
                Log into your customer portal or contact us on WhatsApp to accept quote and approve production.
              </p>
            </div>
          )}

          {/* Artwork Thumbnail */}
          {customOrder.artworkUrl && (
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase text-[#8C6D58]">Uploaded Reference Artwork</span>
              <img src={customOrder.artworkUrl} alt="Reference Artwork" className="h-40 rounded border border-[#E8D8CE] object-cover" />
            </div>
          )}

          <div className="flex justify-end">
            <a
              href={`https://wa.me/919876543210?text=${encodeURIComponent(`Hi Z Embroidery, checking status of my custom request ${customOrder.requestCode}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-green-700 text-white text-xs font-bold uppercase rounded flex items-center gap-1"
            >
              <MessageCircle className="w-4 h-4" /> Inquire via WhatsApp
            </a>
          </div>
        </div>
      )}

    </div>
  );
};
