import React, { useState, useEffect } from 'react';
import { Plus, Tag, Trash2 } from 'lucide-react';
import { Coupon } from '../../types';
import { apiRequest } from '../../services/apiClient';

export const AdminCoupons: React.FC = () => {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);

  // New Coupon Form
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<'PERCENTAGE' | 'FIXED'>('PERCENTAGE');
  const [discountValue, setDiscountValue] = useState(15);
  const [minOrderValue, setMinOrderValue] = useState(2000);

  const fetchCoupons = () => {
    setLoading(true);
    apiRequest<Coupon[]>('/api/coupons')
      .then(data => {
        setCoupons(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code) return;

    try {
      await apiRequest('/api/coupons', {
        method: 'POST',
        body: JSON.stringify({
          code: code.toUpperCase(),
          discountType,
          discountValue,
          minOrderValue,
          isActive: true
        })
      });

      setCode('');
      fetchCoupons();
    } catch (err: any) {
      alert(err.message || 'Failed to create coupon');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiRequest(`/api/coupons/${id}`, { method: 'DELETE' });
      fetchCoupons();
    } catch (err: any) {
      alert(err.message || 'Failed to delete coupon');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Create Coupon Form */}
      <div className="bg-white p-6 rounded-lg border border-[#E8D8CE] space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-[#2C221E] flex items-center gap-2">
          <Tag className="w-4 h-4 text-[#8C6D58]" /> Create Promotional Coupon
        </h2>

        <form onSubmit={handleCreateCoupon} className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <label className="block font-bold text-[#8C6D58] uppercase mb-1">Coupon Code *</label>
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g. FESTIVE20"
              className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D8C3B5] rounded uppercase font-mono"
            />
          </div>

          <div>
            <label className="block font-bold text-[#8C6D58] uppercase mb-1">Type</label>
            <select
              value={discountType}
              onChange={(e) => setDiscountType(e.target.value as any)}
              className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D8C3B5] rounded"
            >
              <option value="PERCENTAGE">Percentage (%) Off</option>
              <option value="FIXED">Fixed Amount (₹) Off</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-[#8C6D58] uppercase mb-1">Discount Value</label>
            <input
              type="number"
              required
              value={discountValue}
              onChange={(e) => setDiscountValue(Number(e.target.value))}
              className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D8C3B5] rounded"
            />
          </div>

          <div>
            <label className="block font-bold text-[#8C6D58] uppercase mb-1">Min Order Value (₹)</label>
            <input
              type="number"
              value={minOrderValue}
              onChange={(e) => setMinOrderValue(Number(e.target.value))}
              className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D8C3B5] rounded"
            />
          </div>

          <div className="sm:col-span-4 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2 bg-[#2C221E] text-white text-xs font-bold uppercase tracking-wider rounded"
            >
              Add Coupon
            </button>
          </div>
        </form>
      </div>

      {/* Coupons Table */}
      <div className="bg-white rounded-lg border border-[#E8D8CE] overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#FAF8F5] border-b border-[#E8D8CE] uppercase font-bold text-[#8C6D58]">
            <tr>
              <th className="p-3">Code</th>
              <th className="p-3">Discount</th>
              <th className="p-3">Min Spend</th>
              <th className="p-3">Uses</th>
              <th className="p-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8D8CE]">
            {coupons.map(cpn => (
              <tr key={cpn.id} className="hover:bg-[#FAF8F5]">
                <td className="p-3 font-mono font-bold text-[#2C221E]">{cpn.code}</td>
                <td className="p-3 font-semibold text-[#2C221E]">
                  {cpn.discountType === 'PERCENTAGE' ? `${cpn.discountValue}% OFF` : `₹${cpn.discountValue} OFF`}
                </td>
                <td className="p-3 text-[#68584E]">₹{cpn.minOrderValue.toLocaleString('en-IN')}</td>
                <td className="p-3 text-[#68584E]">{cpn.usedCount} times</td>
                <td className="p-3 text-right">
                  <button
                    onClick={() => handleDelete(cpn.id)}
                    className="p-1 text-red-600 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
};
