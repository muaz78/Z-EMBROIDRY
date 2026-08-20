import React, { useState, useEffect } from 'react';
import { Package, Search, Eye, Truck, Printer, FileText, CheckCircle2, Clock, Plus, Filter, MessageSquare } from 'lucide-react';
import { Order, OrderAdminNote, Shipment } from '../../types';
import { apiRequest } from '../../services/apiClient';

export const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Selected detail order
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [activeModal, setActiveModal] = useState<'DETAIL' | 'INVOICE' | 'SHIPMENT' | null>(null);

  // Notes state
  const [notes, setNotes] = useState<OrderAdminNote[]>([]);
  const [newNote, setNewNote] = useState('');
  const [submittingNote, setSubmittingNote] = useState(false);

  // Shipment state
  const [carrier, setCarrier] = useState('BlueDart Express');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [trackingUrl, setTrackingUrl] = useState('');
  const [shipmentStatus, setShipmentStatus] = useState('SHIPPED');
  const [submittingShipment, setSubmittingShipment] = useState(false);

  const fetchOrders = () => {
    setLoading(true);
    apiRequest<Order[]>('/api/orders')
      .then(data => {
        setOrders(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleUpdateStatus = async (orderId: string, status: string) => {
    try {
      await apiRequest(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status })
      });
      fetchOrders();
    } catch (err: any) {
      alert(err.message || 'Failed to update order status');
    }
  };

  const handleOpenDetail = async (ord: Order) => {
    setSelectedOrder(ord);
    setActiveModal('DETAIL');
    try {
      const res = await apiRequest<OrderAdminNote[]>(`/api/orders/${ord.id}/notes`);
      setNotes(Array.isArray(res) ? res : []);
    } catch {
      setNotes([]);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder || !newNote.trim()) return;

    setSubmittingNote(true);
    try {
      await apiRequest(`/api/orders/${selectedOrder.id}/notes`, {
        method: 'POST',
        body: JSON.stringify({ note: newNote.trim() })
      });
      const res = await apiRequest<OrderAdminNote[]>(`/api/orders/${selectedOrder.id}/notes`);
      setNotes(Array.isArray(res) ? res : []);
      setNewNote('');
    } catch (err: any) {
      alert(err.message || 'Failed to add note');
    } finally {
      setSubmittingNote(false);
    }
  };

  const handleSaveShipment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder || !trackingNumber.trim()) return;

    setSubmittingShipment(true);
    try {
      await apiRequest('/api/shipments', {
        method: 'POST',
        body: JSON.stringify({
          orderId: selectedOrder.id,
          carrier,
          trackingNumber,
          trackingUrl,
          status: shipmentStatus,
        })
      });

      await handleUpdateStatus(selectedOrder.id, 'SHIPPED');
      setActiveModal(null);
      fetchOrders();
      alert('Tracking & Shipment information updated!');
    } catch (err: any) {
      alert(err.message || 'Failed to update shipment');
    } finally {
      setSubmittingShipment(false);
    }
  };

  const filteredOrders = orders.filter(o => {
    const matchesStatus = statusFilter === 'ALL' || o.status === statusFilter;
    const matchesSearch =
      o.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.customerEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (o.shippingAddress?.phone && o.shippingAddress.phone.includes(searchQuery));
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      
      {/* Top Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-4 rounded-lg border border-[#E8D8CE] gap-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-[#2C221E] flex items-center gap-2">
          <Package className="w-4 h-4 text-[#8C6D58]" /> Store Orders ({filteredOrders.length})
        </h2>

        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto text-xs">
          <div className="relative w-full sm:w-60">
            <Search className="w-4 h-4 text-[#8C6D58] absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search order #, customer, email..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E] focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-auto px-3 py-1.5 bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E] font-bold"
          >
            <option value="ALL">All Statuses</option>
            <option value="CONFIRMED">CONFIRMED</option>
            <option value="PROCESSING">PROCESSING</option>
            <option value="IN_PRODUCTION">IN_PRODUCTION</option>
            <option value="QUALITY_CHECK">QUALITY_CHECK</option>
            <option value="SHIPPED">SHIPPED</option>
            <option value="DELIVERED">DELIVERED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
        </div>
      </div>

      {/* Orders List Table */}
      {loading ? (
        <div className="py-12 text-center text-xs text-[#8C6D58]">Loading Store Orders...</div>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-white p-12 text-center text-xs text-[#8C6D58] rounded border border-[#E8D8CE]">
          No orders match selected query or status.
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-[#E8D8CE] overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF8F5] text-[#8C6D58] font-bold uppercase border-b border-[#E8D8CE]">
                <tr>
                  <th className="p-3">Order Number</th>
                  <th className="p-3">Customer</th>
                  <th className="p-3">Placed Date</th>
                  <th className="p-3">Total Amount</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8D8CE]">
                {filteredOrders.map(ord => (
                  <tr key={ord.id} className="hover:bg-[#FAF8F5]">
                    <td className="p-3 font-bold text-[#2C221E]">{ord.orderNumber}</td>
                    <td className="p-3">
                      <p className="font-semibold text-[#2C221E]">{ord.customerName}</p>
                      <p className="text-[10px] text-[#8C6D58]">{ord.customerEmail}</p>
                    </td>
                    <td className="p-3 text-[#8C6D58]">{new Date(ord.createdAt).toLocaleDateString()}</td>
                    <td className="p-3 font-bold text-[#2C221E]">₹{ord.totalAmount.toLocaleString('en-IN')}</td>
                    <td className="p-3">
                      <select
                        value={ord.status}
                        onChange={(e) => handleUpdateStatus(ord.id, e.target.value)}
                        className="px-2 py-1 bg-[#2C221E] text-white font-bold rounded text-[10px] focus:outline-none"
                      >
                        <option value="CONFIRMED">CONFIRMED</option>
                        <option value="PROCESSING">PROCESSING</option>
                        <option value="IN_PRODUCTION">IN_PRODUCTION</option>
                        <option value="QUALITY_CHECK">QUALITY_CHECK</option>
                        <option value="SHIPPED">SHIPPED</option>
                        <option value="DELIVERED">DELIVERED</option>
                        <option value="CANCELLED">CANCELLED</option>
                      </select>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleOpenDetail(ord)}
                          className="px-2 py-1 bg-[#FAF8F5] border border-[#D8C3B5] text-[#2C221E] hover:bg-[#2C221E] hover:text-white rounded text-[10px] font-bold uppercase flex items-center gap-1 transition-colors"
                        >
                          <Eye className="w-3 h-3" /> View Detail
                        </button>
                        <button
                          onClick={() => { setSelectedOrder(ord); setActiveModal('INVOICE'); }}
                          className="px-2 py-1 bg-[#FAF8F5] border border-[#D8C3B5] text-[#2C221E] hover:bg-[#D4AF37] hover:text-black rounded text-[10px] font-bold uppercase flex items-center gap-1 transition-colors"
                        >
                          <Printer className="w-3 h-3" /> Invoice
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Order Detail Modal */}
      {activeModal === 'DETAIL' && selectedOrder && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg border border-[#E8D8CE] p-6 max-w-3xl w-full max-h-[90vh] overflow-y-auto space-y-6 shadow-xl text-xs">
            <div className="flex justify-between items-center border-b border-[#E8D8CE] pb-3">
              <div>
                <h3 className="text-base font-serif font-bold text-[#2C221E]">{selectedOrder.orderNumber}</h3>
                <p className="text-[#8C6D58]">Placed on {new Date(selectedOrder.createdAt).toLocaleString()}</p>
              </div>
              <button onClick={() => setActiveModal(null)} className="font-bold text-[#8C6D58] hover:text-black">✕ Close</button>
            </div>

            {/* Customer & Shipping Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#FAF8F5] p-4 rounded border border-[#E8D8CE]">
              <div>
                <p className="font-bold text-[#2C221E] mb-1">Customer Profile:</p>
                <p>{selectedOrder.customerName}</p>
                <p className="text-[#8C6D58]">{selectedOrder.customerEmail} | {selectedOrder.customerPhone}</p>
              </div>
              <div>
                <p className="font-bold text-[#2C221E] mb-1">Delivery Address:</p>
                <p>{selectedOrder.shippingAddress?.fullName}</p>
                <p>{selectedOrder.shippingAddress?.street}, {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} - {selectedOrder.shippingAddress?.pincode}</p>
              </div>
            </div>

            {/* Snapshot Items Breakdown */}
            <div className="space-y-2">
              <span className="font-bold uppercase text-[#8C6D58]">Ordered Items</span>
              <div className="space-y-2">
                {selectedOrder.items.map((it, idx) => (
                  <div key={idx} className="p-2 bg-[#FAF8F5] rounded border border-[#E8D8CE] flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      {it.image && <img src={it.image} alt="" className="w-10 h-12 object-cover rounded" />}
                      <div>
                        <p className="font-bold text-[#2C221E]">{it.productName}</p>
                        <p className="text-[10px] text-[#8C6D58]">Size: {it.size || 'Free Size'} | Qty: {it.quantity}</p>
                      </div>
                    </div>
                    <span className="font-bold text-[#2C221E]">₹{it.unitPrice.toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Totals */}
            <div className="bg-[#FAF8F5] p-3 rounded border border-[#E8D8CE] space-y-1 font-bold text-[#2C221E]">
              <div className="flex justify-between"><span>Subtotal:</span><span>₹{selectedOrder.subtotal.toLocaleString('en-IN')}</span></div>
              <div className="flex justify-between text-emerald-700"><span>Discount:</span><span>-₹{selectedOrder.discount.toLocaleString('en-IN')}</span></div>
              <div className="flex justify-between"><span>Shipping Fee:</span><span>₹{selectedOrder.shippingFee.toLocaleString('en-IN')}</span></div>
              <div className="flex justify-between border-t border-[#E8D8CE] pt-1 text-sm text-[#D4AF37]"><span>Total Revenue:</span><span>₹{selectedOrder.totalAmount.toLocaleString('en-IN')}</span></div>
            </div>

            {/* Internal Admin Private Notes */}
            <div className="space-y-3 pt-3 border-t border-[#E8D8CE]">
              <h4 className="font-bold uppercase text-[#8C6D58] flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-[#8C6D58]" /> Internal Private Admin Notes
              </h4>

              {notes.length > 0 && (
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {notes.map(n => (
                    <div key={n.id} className="p-2.5 bg-amber-50 border border-amber-200 rounded text-[11px] text-amber-900">
                      <div className="flex justify-between text-[10px] text-amber-700 mb-1">
                        <span className="font-bold">{n.adminName}</span>
                        <span>{new Date(n.createdAt).toLocaleString()}</span>
                      </div>
                      <p>{n.note}</p>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleAddNote} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add private admin note (not visible to customer)..."
                  value={newNote}
                  onChange={e => setNewNote(e.target.value)}
                  className="flex-1 px-3 py-1.5 bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submittingNote || !newNote.trim()}
                  className="px-4 py-1.5 bg-[#2C221E] text-white rounded font-bold hover:bg-[#D4AF37] hover:text-black transition-colors"
                >
                  Save Note
                </button>
              </form>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-between pt-3 border-t border-[#E8D8CE]">
              <button
                onClick={() => setActiveModal('SHIPMENT')}
                className="px-4 py-2 bg-[#2C221E] text-white rounded font-bold hover:bg-[#D4AF37] hover:text-black transition-colors flex items-center gap-2"
              >
                <Truck className="w-4 h-4" /> Manage Tracking & Shipment
              </button>

              <button
                onClick={() => setActiveModal('INVOICE')}
                className="px-4 py-2 bg-[#D4AF37] text-black rounded font-bold hover:bg-[#2C221E] hover:text-white transition-colors flex items-center gap-2"
              >
                <Printer className="w-4 h-4" /> Generate Printable Invoice
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Shipment Modal */}
      {activeModal === 'SHIPMENT' && selectedOrder && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg border border-[#E8D8CE] p-6 max-w-md w-full space-y-4 shadow-xl text-xs">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#2C221E] border-b border-[#E8D8CE] pb-3">
              Shipment Tracking: {selectedOrder.orderNumber}
            </h3>

            <form onSubmit={handleSaveShipment} className="space-y-3">
              <div>
                <label className="block font-bold text-[#8C6D58] mb-1">Shipping Courier / Carrier</label>
                <input
                  type="text"
                  value={carrier}
                  onChange={e => setCarrier(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E]"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-[#8C6D58] mb-1">Tracking Number / AWB</label>
                <input
                  type="text"
                  placeholder="e.g. AWB987654321"
                  value={trackingNumber}
                  onChange={e => setTrackingNumber(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E]"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-[#8C6D58] mb-1">Tracking URL (Optional)</label>
                <input
                  type="text"
                  placeholder="https://track.courier.com/..."
                  value={trackingUrl}
                  onChange={e => setTrackingUrl(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E8D8CE]">
                <button
                  type="button"
                  onClick={() => setActiveModal('DETAIL')}
                  className="px-4 py-2 border border-[#D8C3B5] rounded font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingShipment}
                  className="px-4 py-2 bg-[#2C221E] text-white rounded font-bold hover:bg-[#D4AF37] hover:text-black transition-colors"
                >
                  Save Tracking Info
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Invoice Modal */}
      {activeModal === 'INVOICE' && selectedOrder && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg border border-[#E8D8CE] p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto space-y-6 shadow-xl text-xs print:p-0 print:border-none">
            <div className="flex justify-between items-start border-b border-[#2C221E] pb-4">
              <div>
                <h1 className="text-xl font-serif font-bold text-[#2C221E]">Z EMBROIDERY</h1>
                <p className="text-[10px] text-[#8C6D58] uppercase tracking-widest">Master Artisan Embroidery Atelier</p>
              </div>
              <div className="text-right">
                <span className="text-sm font-bold text-[#2C221E]">TAX INVOICE</span>
                <p className="text-[10px] text-[#8C6D58]">Invoice #: INV-{selectedOrder.orderNumber}</p>
                <p className="text-[10px] text-[#8C6D58]">Date: {new Date(selectedOrder.createdAt).toLocaleDateString()}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 bg-[#FAF8F5] p-3 rounded border border-[#E8D8CE]">
              <div>
                <p className="font-bold text-[#2C221E]">Billed & Shipped To:</p>
                <p>{selectedOrder.shippingAddress?.fullName}</p>
                <p>{selectedOrder.shippingAddress?.street}</p>
                <p>{selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} - {selectedOrder.shippingAddress?.pincode}</p>
                <p>Phone: {selectedOrder.shippingAddress?.phone}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-[#2C221E]">Payment Details:</p>
                <p>Method: {selectedOrder.paymentMethod || 'Razorpay Online'}</p>
                <p>Status: <span className="font-bold text-emerald-700">{selectedOrder.paymentStatus}</span></p>
              </div>
            </div>

            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#2C221E] text-white font-bold uppercase text-[10px]">
                  <th className="p-2">Item Description</th>
                  <th className="p-2">Qty</th>
                  <th className="p-2">Unit Price</th>
                  <th className="p-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8D8CE]">
                {selectedOrder.items.map((it, idx) => (
                  <tr key={idx}>
                    <td className="p-2 font-semibold">{it.productName} ({it.size || 'Free Size'})</td>
                    <td className="p-2">{it.quantity}</td>
                    <td className="p-2">₹{it.unitPrice.toLocaleString('en-IN')}</td>
                    <td className="p-2 text-right font-bold">₹{(it.unitPrice * it.quantity).toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="bg-[#FAF8F5] p-3 rounded border border-[#E8D8CE] space-y-1 font-bold text-right text-[#2C221E]">
              <p>Subtotal: ₹{selectedOrder.subtotal.toLocaleString('en-IN')}</p>
              <p className="text-emerald-700">Discount: -₹{selectedOrder.discount.toLocaleString('en-IN')}</p>
              <p>Shipping: ₹{selectedOrder.shippingFee.toLocaleString('en-IN')}</p>
              <p className="text-sm text-[#D4AF37] border-t border-[#E8D8CE] pt-1">Total Paid: ₹{selectedOrder.totalAmount.toLocaleString('en-IN')}</p>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-[#E8D8CE] print:hidden">
              <button
                onClick={() => setActiveModal(null)}
                className="px-4 py-2 border border-[#D8C3B5] rounded font-bold"
              >
                Close
              </button>
              <button
                onClick={() => window.print()}
                className="px-6 py-2 bg-[#2C221E] text-white rounded font-bold hover:bg-[#D4AF37] hover:text-black transition-colors flex items-center gap-2"
              >
                <Printer className="w-4 h-4" /> Print Tax Invoice
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
