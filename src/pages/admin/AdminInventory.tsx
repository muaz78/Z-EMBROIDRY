import React, { useState, useEffect } from 'react';
import { Package, AlertTriangle, RefreshCw, History, Plus, Minus, Search, CheckCircle2 } from 'lucide-react';
import { Product, InventoryMovement } from '../../types';
import { apiRequest } from '../../services/apiClient';

export const AdminInventory: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [movements, setMovements] = useState<InventoryMovement[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [adjustModalProduct, setAdjustModalProduct] = useState<{ product: Product; variantId?: string } | null>(null);
  const [adjustmentQty, setAdjustmentQty] = useState<number>(0);
  const [adjustmentReason, setAdjustmentReason] = useState<string>('Restock');
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [prodRes, moveRes] = await Promise.all([
        apiRequest<Product[]>('/api/products'),
        apiRequest<InventoryMovement[]>('/api/inventory/movements')
      ]);
      setProducts(Array.isArray(prodRes) ? prodRes : []);
      setMovements(Array.isArray(moveRes) ? moveRes : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAdjustSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustModalProduct || adjustmentQty === 0) return;

    setSubmitting(true);
    try {
      await apiRequest('/api/inventory/adjust', {
        method: 'POST',
        body: JSON.stringify({
          productId: adjustModalProduct.product.id,
          variantId: adjustModalProduct.variantId,
          quantity: adjustmentQty,
          reason: adjustmentReason,
        })
      });

      setAdjustModalProduct(null);
      setAdjustmentQty(0);
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Failed to adjust stock');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.sku && p.sku.toLowerCase().includes(search.toLowerCase()))
  );

  const lowStockCount = products.filter(p => p.stock <= 3).length;

  return (
    <div className="space-y-6">
      
      {/* Top Header & Low Stock Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-4 rounded-lg border border-[#E8D8CE] gap-4">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#2C221E] flex items-center gap-2">
            <Package className="w-4 h-4 text-[#8C6D58]" /> Inventory & Stock Controls
          </h2>
          <p className="text-xs text-[#8C6D58]">Monitor real-time stock counts, adjust inventory levels, and log movements.</p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#8C6D58] absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search product or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E] focus:outline-none"
          />
        </div>
      </div>

      {lowStockCount > 0 && (
        <div className="bg-amber-50 border border-amber-200 text-amber-900 p-4 rounded-lg flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 font-bold">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
            <span>Low Stock Alert: {lowStockCount} item(s) have 3 or fewer units remaining in stock.</span>
          </div>
        </div>
      )}

      {/* Products Stock Table */}
      {loading ? (
        <div className="py-12 text-center text-xs text-[#8C6D58]">Loading Inventory Database...</div>
      ) : (
        <div className="bg-white rounded-lg border border-[#E8D8CE] overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF8F5] text-[#8C6D58] font-bold uppercase border-b border-[#E8D8CE]">
                <tr>
                  <th className="p-3">Product Name</th>
                  <th className="p-3">SKU</th>
                  <th className="p-3">Stock Count</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8D8CE]">
                {filteredProducts.map(p => {
                  const status = p.stock === 0 ? 'OUT OF STOCK' : p.stock <= 3 ? 'LOW STOCK' : 'IN STOCK';
                  const badgeColor = p.stock === 0 ? 'bg-red-100 text-red-800' : p.stock <= 3 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800';

                  return (
                    <tr key={p.id} className="hover:bg-[#FAF8F5]">
                      <td className="p-3 font-bold text-[#2C221E] flex items-center gap-3">
                        {p.images?.[0] && <img src={p.images[0]} alt="" className="w-8 h-8 object-cover rounded" />}
                        <span>{p.name}</span>
                      </td>
                      <td className="p-3 font-mono text-[#8C6D58]">{p.sku || 'N/A'}</td>
                      <td className="p-3 font-bold text-[#2C221E]">{p.stock} units</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${badgeColor}`}>
                          {status}
                        </span>
                      </td>
                      <td className="p-3">
                        <button
                          onClick={() => setAdjustModalProduct({ product: p })}
                          className="px-2.5 py-1 bg-[#2C221E] hover:bg-[#D4AF37] text-white hover:text-black rounded text-[10px] font-bold uppercase transition-colors"
                        >
                          Adjust Stock
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Movement Logs History */}
      <div className="bg-white p-6 rounded-lg border border-[#E8D8CE] space-y-4 shadow-sm">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#2C221E] flex items-center gap-2 border-b border-[#E8D8CE] pb-3">
          <History className="w-4 h-4 text-[#8C6D58]" /> Inventory Movement History
        </h3>

        {movements.length === 0 ? (
          <p className="text-xs text-[#8C6D58] py-4">No inventory adjustments recorded yet.</p>
        ) : (
          <div className="space-y-2">
            {movements.slice(0, 15).map(m => (
              <div key={m.id} className="p-3 bg-[#FAF8F5] rounded border border-[#E8D8CE] text-xs flex justify-between items-center">
                <div>
                  <span className="font-bold text-[#2C221E]">{m.productName || 'Catalog Product'}</span>
                  <span className="text-[#8C6D58] ml-2">— Reason: {m.reason}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`font-bold ${m.quantity > 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                    {m.quantity > 0 ? `+${m.quantity}` : m.quantity} units
                  </span>
                  <span className="text-[10px] text-[#8C6D58]">
                    {new Date(m.createdAt).toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Adjust Stock Modal */}
      {adjustModalProduct && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg border border-[#E8D8CE] p-6 max-w-md w-full space-y-4 shadow-xl">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#2C221E] border-b border-[#E8D8CE] pb-3">
              Adjust Stock: {adjustModalProduct.product.name}
            </h3>

            <p className="text-xs text-[#8C6D58]">
              Current stock level: <strong className="text-[#2C221E]">{adjustModalProduct.product.stock} units</strong>
            </p>

            <form onSubmit={handleAdjustSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-[#8C6D58] mb-1">Adjustment Quantity (+ or -)</label>
                <input
                  type="number"
                  placeholder="e.g. +10 or -2"
                  value={adjustmentQty || ''}
                  onChange={(e) => setAdjustmentQty(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E] font-bold text-sm focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-[#8C6D58] mb-1">Reason for Movement</label>
                <select
                  value={adjustmentReason}
                  onChange={(e) => setAdjustmentReason(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E] focus:outline-none font-bold"
                >
                  <option value="Restock">Restock / New Arrival</option>
                  <option value="Damaged">Damaged / Defective Deficit</option>
                  <option value="Correction">Audit Correction</option>
                  <option value="Return">Customer Return Restock</option>
                  <option value="Manual Adjustment">Manual Adjustment</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E8D8CE]">
                <button
                  type="button"
                  onClick={() => setAdjustModalProduct(null)}
                  className="px-4 py-2 border border-[#D8C3B5] rounded font-bold hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || adjustmentQty === 0}
                  className="px-4 py-2 bg-[#2C221E] text-white rounded font-bold hover:bg-[#D4AF37] hover:text-black transition-colors"
                >
                  {submitting ? 'Updating...' : 'Save Adjustment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
