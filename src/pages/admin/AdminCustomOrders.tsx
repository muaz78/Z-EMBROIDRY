import React, { useState, useEffect } from 'react';
import { Sparkles, FileText, Send, MessageCircle, Clock, CheckCircle2, Image as ImageIcon, Download, AlertCircle, RefreshCw, XCircle } from 'lucide-react';
import { CustomOrder, CustomOrderStatus } from '../../types';
import { apiRequest } from '../../services/apiClient';

export const AdminCustomOrders: React.FC = () => {
  const [customOrders, setCustomOrders] = useState<CustomOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<CustomOrder | null>(null);

  // Quote Form State
  const [baseProductFee, setBaseProductFee] = useState<number>(2500);
  const [embroideryFee, setEmbroideryFee] = useState<number>(2000);
  const [customizationFee, setCustomizationFee] = useState<number>(500);
  const [shippingFee, setShippingFee] = useState<number>(150);
  const [discount, setDiscount] = useState<number>(0);
  const [quoteNotes, setQuoteNotes] = useState<string>('Includes digitizing, hand zardozi stitching, and express delivery.');
  const [expiryDays, setExpiryDays] = useState<number>(7);
  const [submittingQuote, setSubmittingQuote] = useState(false);

  // Chat message state
  const [newMessage, setNewMessage] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);

  // Additional info request state
  const [infoPrompt, setInfoPrompt] = useState('');

  const fetchCustomOrders = () => {
    setLoading(true);
    apiRequest<CustomOrder[]>('/api/custom-orders')
      .then(data => {
        const orders = Array.isArray(data) ? data : [];
        setCustomOrders(orders);
        if (orders.length > 0 && !selectedOrder) {
          setSelectedOrder(orders[0]);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchCustomOrders();
  }, []);

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      await apiRequest(`/api/custom-orders/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status })
      });
      fetchCustomOrders();
    } catch (err: any) {
      alert(err.message || 'Failed to update custom order status');
    }
  };

  const handleSendQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;

    setSubmittingQuote(true);
    const totalAmount = Math.max(10, baseProductFee + embroideryFee + customizationFee + shippingFee - discount);
    const validUntil = new Date(Date.now() + expiryDays * 24 * 3600 * 1000).toISOString();

    try {
      await apiRequest(`/api/custom-orders/${selectedOrder.id}/quote`, {
        method: 'POST',
        body: JSON.stringify({
          productFee: baseProductFee,
          embroideryFee,
          customizationFee,
          shippingFee,
          discount,
          totalAmount,
          adminNotes: quoteNotes,
          validUntil,
        })
      });

      fetchCustomOrders();
      alert('Custom quotation successfully sent to patron!');
    } catch (err: any) {
      alert(err.message || 'Failed to send quote');
    } finally {
      setSubmittingQuote(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder || !newMessage.trim()) return;

    setSendingMessage(true);
    try {
      await apiRequest(`/api/custom-orders/${selectedOrder.id}/message`, {
        method: 'POST',
        body: JSON.stringify({
          senderName: 'Studio Head Artisan',
          message: newMessage.trim(),
        })
      });

      setNewMessage('');
      fetchCustomOrders();
    } catch (err: any) {
      alert(err.message || 'Failed to send message');
    } finally {
      setSendingMessage(false);
    }
  };

  const handleRequestInfo = async () => {
    if (!selectedOrder || !infoPrompt.trim()) return;
    try {
      await apiRequest(`/api/custom-orders/${selectedOrder.id}/message`, {
        method: 'POST',
        body: JSON.stringify({
          senderName: 'Studio Head Artisan',
          message: `ACTION REQUIRED: ${infoPrompt.trim()}`
        })
      });
      await handleUpdateStatus(selectedOrder.id, 'NEEDS_INFORMATION');
      setInfoPrompt('');
      fetchCustomOrders();
    } catch (err: any) {
      alert(err.message || 'Failed to request info');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-4 rounded-lg border border-[#E8D8CE]">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#2C221E] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#D4AF37]" /> Bespoke Custom Embroidery Workspace
          </h2>
          <p className="text-xs text-[#8C6D58]">Review custom requests, manage artwork files, send quotes, and communicate with patrons.</p>
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center text-xs text-[#8C6D58]">Loading Custom Order Workspace...</div>
      ) : customOrders.length === 0 ? (
        <div className="bg-white p-12 text-center text-xs text-[#8C6D58] rounded border border-[#E8D8CE]">
          No custom requests received yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Order Request Selector Sidebar */}
          <div className="bg-white p-4 rounded-lg border border-[#E8D8CE] space-y-3 shadow-sm lg:col-span-1 h-fit">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#8C6D58] border-b border-[#E8D8CE] pb-2">
              Requests Directory ({customOrders.length})
            </h3>
            <div className="space-y-2 max-h-[600px] overflow-y-auto">
              {customOrders.map(co => (
                <button
                  key={co.id}
                  onClick={() => setSelectedOrder(co)}
                  className={`w-full p-3 text-left rounded border text-xs space-y-1 transition-colors ${selectedOrder?.id === co.id ? 'bg-[#1E1714] text-white border-[#D4AF37]' : 'bg-[#FAF8F5] border-[#E8D8CE] text-[#2C221E] hover:border-[#D8C3B5]'}`}
                >
                  <div className="flex justify-between items-center font-bold">
                    <span>{co.requestCode}</span>
                    <span className="text-[10px] px-2 py-0.5 bg-[#D4AF37] text-black rounded uppercase">{co.status}</span>
                  </div>
                  <p className="truncate font-medium">{co.customerName}</p>
                  <p className="text-[10px] opacity-70">{co.category} ({co.productType})</p>
                </button>
              ))}
            </div>
          </div>

          {/* Main 3-Column + Bottom Workspace */}
          {selectedOrder && (
            <div className="lg:col-span-3 space-y-6">
              
              {/* Top 3-Column Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* LEFT: Design & Files Preview */}
                <div className="bg-white p-4 rounded-lg border border-[#E8D8CE] space-y-3 shadow-sm text-xs">
                  <h4 className="font-bold uppercase text-[#8C6D58] border-b border-[#E8D8CE] pb-2 flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-[#D4AF37]" /> Design & Artwork Files
                  </h4>
                  {selectedOrder.designFiles && selectedOrder.designFiles.length > 0 ? (
                    <div className="space-y-3">
                      {selectedOrder.designFiles.map((fileUrl, idx) => (
                        <div key={idx} className="space-y-2 bg-[#FAF8F5] p-2 rounded border border-[#E8D8CE]">
                          <img src={fileUrl} alt="Design preview" className="w-full h-40 object-cover rounded" />
                          <a
                            href={fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full py-1 bg-[#2C221E] text-white rounded text-[10px] font-bold flex items-center justify-center gap-1 hover:bg-[#D4AF37] hover:text-black transition-colors"
                          >
                            <Download className="w-3 h-3" /> View / Download Artwork
                          </a>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-8 text-center text-[#8C6D58] bg-[#FAF8F5] rounded border border-[#E8D8CE]">
                      No design file uploaded.
                    </div>
                  )}
                </div>

                {/* CENTER: Customer Specification */}
                <div className="bg-white p-4 rounded-lg border border-[#E8D8CE] space-y-3 shadow-sm text-xs">
                  <h4 className="font-bold uppercase text-[#8C6D58] border-b border-[#E8D8CE] pb-2 flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-[#8C6D58]" /> Patron Specifications
                  </h4>
                  <div className="space-y-1.5 text-[#2C221E]">
                    <p><strong className="text-[#8C6D58]">Request Code:</strong> {selectedOrder.requestCode}</p>
                    <p><strong className="text-[#8C6D58]">Customer:</strong> {selectedOrder.customerName}</p>
                    <p><strong className="text-[#8C6D58]">Contact:</strong> {selectedOrder.customerEmail} | {selectedOrder.customerPhone}</p>
                    <p><strong className="text-[#8C6D58]">Garment Type:</strong> {selectedOrder.category} ({selectedOrder.productType})</p>
                    <p><strong className="text-[#8C6D58]">Dimensions / Size:</strong> {selectedOrder.size || selectedOrder.dimensions}</p>
                    <p><strong className="text-[#8C6D58]">Thread Colors:</strong> {(selectedOrder.threadColors || []).join(', ')}</p>
                    <p><strong className="text-[#8C6D58]">Embroidery Placement:</strong> {selectedOrder.placement}</p>
                    <div className="pt-2 border-t border-[#E8D8CE]">
                      <strong className="text-[#8C6D58]">Special Instructions:</strong>
                      <p className="bg-[#FAF8F5] p-2 rounded border border-[#E8D8CE] mt-1 text-[11px] text-[#2C221E]">
                        {selectedOrder.instructions}
                      </p>
                    </div>
                  </div>
                </div>

                {/* RIGHT: State Machine & Itemized Quote Builder */}
                <div className="bg-white p-4 rounded-lg border border-[#E8D8CE] space-y-4 shadow-sm text-xs">
                  <h4 className="font-bold uppercase text-[#8C6D58] border-b border-[#E8D8CE] pb-2 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-[#D4AF37]" /> Status & Itemized Quote
                  </h4>

                  <div className="space-y-1.5">
                    <label className="block font-bold text-[#8C6D58]">Update Order State</label>
                    <select
                      value={selectedOrder.status}
                      onChange={(e) => handleUpdateStatus(selectedOrder.id, e.target.value)}
                      className="w-full px-3 py-1.5 bg-[#2C221E] text-white font-bold rounded focus:outline-none"
                    >
                      <option value="SUBMITTED">SUBMITTED</option>
                      <option value="UNDER_REVIEW">UNDER_REVIEW</option>
                      <option value="NEEDS_INFORMATION">NEEDS_INFORMATION</option>
                      <option value="QUOTE_SENT">QUOTE_SENT</option>
                      <option value="CUSTOMER_REVIEW">CUSTOMER_REVIEW</option>
                      <option value="QUOTE_ACCEPTED">QUOTE_ACCEPTED</option>
                      <option value="PAYMENT_PENDING">PAYMENT_PENDING</option>
                      <option value="PAID">PAID</option>
                      <option value="IN_PRODUCTION">IN_PRODUCTION</option>
                      <option value="QUALITY_CHECK">QUALITY_CHECK</option>
                      <option value="READY_TO_SHIP">READY_TO_SHIP</option>
                      <option value="SHIPPED">SHIPPED</option>
                      <option value="DELIVERED">DELIVERED</option>
                      <option value="CANCELLED">CANCELLED</option>
                      <option value="DECLINED">DECLINED</option>
                    </select>
                  </div>

                  {/* Request Info Box */}
                  <div className="bg-[#FAF8F5] p-2 rounded border border-[#E8D8CE] space-y-2">
                    <label className="block font-bold text-[#8C6D58]">Request Info From Patron</label>
                    <input
                      type="text"
                      placeholder="e.g. Please upload higher res artwork"
                      value={infoPrompt}
                      onChange={e => setInfoPrompt(e.target.value)}
                      className="w-full px-2 py-1 border border-[#D8C3B5] rounded focus:outline-none"
                    />
                    <button
                      onClick={handleRequestInfo}
                      disabled={!infoPrompt.trim()}
                      className="w-full py-1 bg-[#8C6D58] text-white rounded font-bold hover:bg-[#2C221E] disabled:opacity-40"
                    >
                      Send Request
                    </button>
                  </div>

                  {/* Quote Form */}
                  <form onSubmit={handleSendQuote} className="space-y-2 pt-2 border-t border-[#E8D8CE]">
                    <span className="font-bold text-[#2C221E] uppercase text-[10px]">Itemized Quotation</span>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] text-[#8C6D58]">Base Product (₹)</label>
                        <input
                          type="number"
                          value={baseProductFee}
                          onChange={e => setBaseProductFee(Number(e.target.value))}
                          className="w-full px-2 py-1 border border-[#D8C3B5] rounded"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-[#8C6D58]">Embroidery Work (₹)</label>
                        <input
                          type="number"
                          value={embroideryFee}
                          onChange={e => setEmbroideryFee(Number(e.target.value))}
                          className="w-full px-2 py-1 border border-[#D8C3B5] rounded"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-[#8C6D58]">Customization (₹)</label>
                        <input
                          type="number"
                          value={customizationFee}
                          onChange={e => setCustomizationFee(Number(e.target.value))}
                          className="w-full px-2 py-1 border border-[#D8C3B5] rounded"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-[#8C6D58]">Shipping Fee (₹)</label>
                        <input
                          type="number"
                          value={shippingFee}
                          onChange={e => setShippingFee(Number(e.target.value))}
                          className="w-full px-2 py-1 border border-[#D8C3B5] rounded"
                        />
                      </div>
                    </div>

                    <div className="pt-2 flex justify-between items-center font-bold text-[#2C221E]">
                      <span>Quoted Total:</span>
                      <span className="text-sm text-[#D4AF37]">₹{(baseProductFee + embroideryFee + customizationFee + shippingFee - discount).toLocaleString('en-IN')}</span>
                    </div>

                    <button
                      type="submit"
                      disabled={submittingQuote}
                      className="w-full py-2 bg-[#D4AF37] text-black rounded font-bold uppercase tracking-wider hover:bg-[#2C221E] hover:text-white transition-colors"
                    >
                      {submittingQuote ? 'Sending Quote...' : 'Send Itemized Quote'}
                    </button>
                  </form>
                </div>

              </div>

              {/* BOTTOM: Interactive Messages & Timeline */}
              <div className="bg-white p-6 rounded-lg border border-[#E8D8CE] space-y-4 shadow-sm text-xs">
                <h4 className="font-bold uppercase text-[#2C221E] border-b border-[#E8D8CE] pb-2 flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-[#8C6D58]" /> Patron Correspondence & Notes
                </h4>

                <div className="space-y-3 max-h-60 overflow-y-auto p-3 bg-[#FAF8F5] rounded border border-[#E8D8CE]">
                  {(selectedOrder.messages || []).map((msg, i) => (
                    <div key={i} className={`p-3 rounded-lg border ${msg.sender === 'ADMIN' ? 'bg-[#1E1714] text-white border-[#D4AF37] ml-8' : 'bg-white text-[#2C221E] border-[#E8D8CE] mr-8'}`}>
                      <div className="flex justify-between items-center text-[10px] opacity-70 mb-1">
                        <span className="font-bold">{msg.senderName} ({msg.sender})</span>
                        <span>{new Date(msg.createdAt).toLocaleString()}</span>
                      </div>
                      <p>{msg.message}</p>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Type message to patron..."
                    value={newMessage}
                    onChange={e => setNewMessage(e.target.value)}
                    className="flex-1 px-3 py-2 bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={sendingMessage || !newMessage.trim()}
                    className="px-4 py-2 bg-[#2C221E] text-white rounded font-bold hover:bg-[#D4AF37] hover:text-black transition-colors flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" /> Send
                  </button>
                </form>
              </div>

            </div>
          )}

        </div>
      )}
    </div>
  );
};
