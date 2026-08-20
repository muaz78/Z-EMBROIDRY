import React, { useState, useEffect } from 'react';
import { Users, Search, ShoppingBag, Sparkles, Calendar, DollarSign, Mail, Phone, Eye, ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { CustomerProfileSummary, Order, CustomOrder } from '../../types';
import { apiRequest } from '../../services/apiClient';

export const AdminCustomers: React.FC = () => {
  const [customers, setCustomers] = useState<CustomerProfileSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerProfileSummary | null>(null);
  const [customerOrders, setCustomerOrders] = useState<Order[]>([]);
  const [customerCustomOrders, setCustomerCustomOrders] = useState<CustomOrder[]>([]);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const fetchCustomers = () => {
    setLoading(true);
    const query = new URLSearchParams({ search, page: String(page), limit: '10' }).toString();
    apiRequest<{ data: CustomerProfileSummary[]; pagination: { page: number; totalPages: number } }>(`/api/customers?${query}`)
      .then(res => {
        if (res && Array.isArray(res.data)) {
          setCustomers(res.data);
          setTotalPages(res.pagination?.totalPages || 1);
        } else if (Array.isArray(res)) {
          setCustomers(res as any);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchCustomers();
  }, [search, page]);

  const handleSelectCustomer = async (cust: CustomerProfileSummary) => {
    setSelectedCustomer(cust);
    setLoadingDetail(true);
    try {
      const res = await apiRequest<{ orders: Order[]; customOrders: CustomOrder[] }>(`/api/customers/${cust.id}`);
      setCustomerOrders(res.orders || []);
      setCustomerCustomOrders(res.customOrders || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingDetail(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-4 rounded-lg border border-[#E8D8CE] gap-4">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#2C221E] flex items-center gap-2">
            <Users className="w-4 h-4 text-[#8C6D58]" /> Patron CRM & Directory
          </h2>
          <p className="text-xs text-[#8C6D58]">View customer profiles, order history, and total spending.</p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#8C6D58] absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search name, email, or phone..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E] focus:outline-none"
          />
        </div>
      </div>

      {selectedCustomer ? (
        <div className="bg-white p-6 rounded-lg border border-[#E8D8CE] space-y-6">
          <div className="flex justify-between items-center border-b border-[#E8D8CE] pb-4">
            <button
              onClick={() => setSelectedCustomer(null)}
              className="text-xs text-[#8C6D58] hover:text-[#2C221E] font-bold flex items-center gap-1"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Directory
            </button>
            <span className="text-xs font-bold text-[#D4AF37] uppercase tracking-widest bg-[#1E1714] px-3 py-1 rounded">
              Customer Profile
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#FAF8F5] p-4 rounded border border-[#E8D8CE] space-y-3">
              <h3 className="text-sm font-bold text-[#2C221E]">{selectedCustomer.name}</h3>
              <div className="text-xs space-y-1.5 text-[#8C6D58]">
                <p className="flex items-center gap-2"><Mail className="w-3.5 h-3.5" /> {selectedCustomer.email}</p>
                <p className="flex items-center gap-2"><Phone className="w-3.5 h-3.5" /> {selectedCustomer.phone || 'N/A'}</p>
                <p className="flex items-center gap-2"><Calendar className="w-3.5 h-3.5" /> Registered: {new Date(selectedCustomer.registrationDate).toLocaleDateString()}</p>
              </div>
            </div>

            <div className="bg-[#FAF8F5] p-4 rounded border border-[#E8D8CE] space-y-2">
              <span className="text-[10px] font-bold uppercase text-[#8C6D58]">Total Spend</span>
              <p className="text-xl font-serif font-bold text-[#2C221E]">
                ₹{selectedCustomer.totalSpend.toLocaleString('en-IN')}
              </p>
              <p className="text-xs text-[#8C6D58]">{selectedCustomer.orderCount} standard order(s)</p>
            </div>

            <div className="bg-[#FAF8F5] p-4 rounded border border-[#E8D8CE] space-y-2">
              <span className="text-[10px] font-bold uppercase text-[#8C6D58]">Custom Requests</span>
              <p className="text-xl font-serif font-bold text-[#D4AF37]">
                {selectedCustomer.customOrderCount} Bespoke Request(s)
              </p>
              <p className="text-xs text-[#8C6D58]">Last Order: {selectedCustomer.lastOrderDate ? new Date(selectedCustomer.lastOrderDate).toLocaleDateString() : 'None'}</p>
            </div>
          </div>

          {loadingDetail ? (
            <p className="text-center text-xs py-8 text-[#8C6D58]">Loading customer history...</p>
          ) : (
            <div className="space-y-6 pt-4 border-t border-[#E8D8CE]">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#2C221E] mb-3 flex items-center gap-1.5">
                  <ShoppingBag className="w-4 h-4 text-[#8C6D58]" /> Standard Store Orders ({customerOrders.length})
                </h4>
                {customerOrders.length === 0 ? (
                  <p className="text-xs text-[#8C6D58]">No standard orders placed yet.</p>
                ) : (
                  <div className="space-y-2">
                    {customerOrders.map(o => (
                      <div key={o.id} className="p-3 bg-[#FAF8F5] rounded border border-[#E8D8CE] text-xs flex justify-between items-center">
                        <div>
                          <span className="font-bold text-[#2C221E]">{o.orderNumber}</span>
                          <span className="text-[#8C6D58] ml-2">({new Date(o.createdAt).toLocaleDateString()})</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="font-bold text-[#2C221E]">₹{o.totalAmount.toLocaleString('en-IN')}</span>
                          <span className="px-2 py-0.5 bg-[#2C221E] text-white rounded text-[10px] uppercase font-bold">{o.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#2C221E] mb-3 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#D4AF37]" /> Custom Embroidery Requests ({customerCustomOrders.length})
                </h4>
                {customerCustomOrders.length === 0 ? (
                  <p className="text-xs text-[#8C6D58]">No custom requests submitted yet.</p>
                ) : (
                  <div className="space-y-2">
                    {customerCustomOrders.map(co => (
                      <div key={co.id} className="p-3 bg-[#FAF8F5] rounded border border-[#E8D8CE] text-xs flex justify-between items-center">
                        <div>
                          <span className="font-bold text-[#2C221E]">{co.requestCode}</span>
                          <span className="text-[#8C6D58] ml-2">— {co.category} ({co.productType})</span>
                        </div>
                        <span className="px-2 py-0.5 bg-[#D4AF37] text-black rounded text-[10px] uppercase font-bold">{co.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      ) : loading ? (
        <div className="py-12 text-center text-xs text-[#8C6D58]">Loading Customer Profiles...</div>
      ) : customers.length === 0 ? (
        <div className="bg-white p-12 text-center text-xs text-[#8C6D58] rounded border border-[#E8D8CE]">
          No customers found matching search filter.
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-[#E8D8CE] overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF8F5] text-[#8C6D58] font-bold uppercase border-b border-[#E8D8CE]">
                <tr>
                  <th className="p-3">Customer Name</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Phone</th>
                  <th className="p-3">Orders</th>
                  <th className="p-3">Total Spend</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8D8CE]">
                {customers.map(cust => (
                  <tr key={cust.id} className="hover:bg-[#FAF8F5]">
                    <td className="p-3 font-bold text-[#2C221E]">{cust.name}</td>
                    <td className="p-3 text-[#8C6D58]">{cust.email}</td>
                    <td className="p-3 text-[#8C6D58]">{cust.phone || 'N/A'}</td>
                    <td className="p-3 font-semibold">{cust.orderCount} Standard / {cust.customOrderCount} Custom</td>
                    <td className="p-3 font-bold text-[#2C221E]">₹{cust.totalSpend.toLocaleString('en-IN')}</td>
                    <td className="p-3">
                      <button
                        onClick={() => handleSelectCustomer(cust)}
                        className="px-2.5 py-1 bg-[#2C221E] hover:bg-[#D4AF37] text-white hover:text-black rounded text-[10px] font-bold uppercase transition-colors flex items-center gap-1"
                      >
                        <Eye className="w-3 h-3" /> View Profile
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="p-3 border-t border-[#E8D8CE] flex justify-between items-center text-xs bg-[#FAF8F5]">
              <span className="text-[#8C6D58]">Page {page} of {totalPages}</span>
              <div className="flex gap-2">
                <button
                  disabled={page === 1}
                  onClick={() => setPage(p => p - 1)}
                  className="px-2.5 py-1 border border-[#D8C3B5] rounded disabled:opacity-40"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  disabled={page === totalPages}
                  onClick={() => setPage(p => p + 1)}
                  className="px-2.5 py-1 border border-[#D8C3B5] rounded disabled:opacity-40"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
