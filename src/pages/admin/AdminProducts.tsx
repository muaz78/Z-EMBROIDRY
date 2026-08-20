import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, Sparkles, Check, X, Eye } from 'lucide-react';
import { Product } from '../../types';
import { apiRequest } from '../../services/apiClient';

export const AdminProducts: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);

  const fetchProducts = () => {
    setLoading(true);
    apiRequest<Product[]>('/api/products')
      .then(data => {
        setProducts(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleOpenAdd = () => {
    setEditingProduct({
      name: '',
      slug: '',
      sku: `ZE-PROD-${Math.floor(1000 + Math.random() * 9000)}`,
      category: 'Traditional Wear',
      price: 4999,
      compareAtPrice: 5999,
      description: '',
      embroideryType: 'Hand Zardozi',
      material: 'Pure Raw Silk',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: ['Ivory White', 'Deep Red'],
      images: ['https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80'],
      inStock: true,
      stock: 10,
      featured: false,
      rating: 5.0,
      reviewCount: 1,
      careInstructions: 'Dry clean only. Store wrapped in muslin cloth.',
      shippingInfo: 'Dispatched in 3-5 business days',
      returnInfo: 'Returns accepted within 7 days'
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await apiRequest(`/api/products/${id}`, { method: 'DELETE' });
      fetchProducts();
    } catch (err: any) {
      alert(err.message || 'Failed to delete product');
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    const method = editingProduct.id ? 'PUT' : 'POST';
    const url = editingProduct.id ? `/api/products/${editingProduct.id}` : '/api/products';

    const slug = editingProduct.slug || editingProduct.name?.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || `item-${Date.now()}`;

    try {
      await apiRequest(url, {
        method,
        body: JSON.stringify({ ...editingProduct, slug })
      });
      setIsModalOpen(false);
      fetchProducts();
    } catch (err: any) {
      alert(err.message || 'Failed to save product');
    }
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Header controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-4 rounded-lg border border-[#E8D8CE] gap-4">
        <div className="relative flex-1 max-w-xs">
          <Search className="w-4 h-4 text-[#8C6D58] absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search SKU, Title, Category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E]"
          />
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2 bg-[#2C221E] hover:bg-[#8C6D58] text-white text-xs font-bold uppercase tracking-wider rounded flex items-center gap-1.5 shadow"
        >
          <Plus className="w-4 h-4" /> Add New Embroidery Piece
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-[#E8D8CE] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF8F5] border-b border-[#E8D8CE] uppercase font-bold text-[#8C6D58]">
              <tr>
                <th className="p-3">Item</th>
                <th className="p-3">Category</th>
                <th className="p-3">SKU</th>
                <th className="p-3">Price</th>
                <th className="p-3">Stock</th>
                <th className="p-3">Featured</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8D8CE]">
              {loading ? (
                <tr><td colSpan={7} className="p-8 text-center text-[#8C6D58]">Loading Products...</td></tr>
              ) : filteredProducts.length === 0 ? (
                <tr><td colSpan={7} className="p-8 text-center text-[#8C6D58]">No products found.</td></tr>
              ) : (
                filteredProducts.map(prod => (
                  <tr key={prod.id} className="hover:bg-[#FAF8F5] transition-colors">
                    <td className="p-3 flex items-center gap-3">
                      <img src={prod.images[0]} alt="" className="w-10 h-12 object-cover rounded bg-[#F4EFEA]" />
                      <div>
                        <p className="font-semibold text-[#2C221E]">{prod.name}</p>
                        <p className="text-[10px] text-[#8C6D58]">{prod.embroideryType}</p>
                      </div>
                    </td>
                    <td className="p-3 font-medium text-[#68584E]">{prod.category}</td>
                    <td className="p-3 font-mono text-[#2C221E]">{prod.sku}</td>
                    <td className="p-3 font-bold text-[#2C221E]">₹{prod.price.toLocaleString('en-IN')}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        prod.stock > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {prod.stock} units
                      </span>
                    </td>
                    <td className="p-3">
                      {prod.featured ? (
                        <span className="text-xs font-bold text-[#D4AF37] flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5" /> Yes
                        </span>
                      ) : (
                        <span className="text-gray-400">No</span>
                      )}
                    </td>
                    <td className="p-3 text-right space-x-2">
                      <button
                        onClick={() => handleOpenEdit(prod)}
                        className="p-1.5 text-blue-700 hover:bg-blue-50 rounded"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(prod.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && editingProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white max-w-2xl w-full rounded-lg shadow-2xl border border-[#E8D8CE] p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-[#E8D8CE] pb-3">
              <h3 className="text-base font-serif font-bold text-[#2C221E]">
                {editingProduct.id ? 'Edit Embroidery Product' : 'Add New Embroidery Product'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-black">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-[#8C6D58] uppercase mb-1">Product Title *</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.name || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D8C3B5] rounded"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#8C6D58] uppercase mb-1">Category *</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.category || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D8C3B5] rounded"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#8C6D58] uppercase mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    required
                    value={editingProduct.price || 0}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D8C3B5] rounded"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#8C6D58] uppercase mb-1">Stock Quantity *</label>
                  <input
                    type="number"
                    required
                    value={editingProduct.stock || 0}
                    onChange={(e) => setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D8C3B5] rounded"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#8C6D58] uppercase mb-1">Embroidery Style</label>
                  <input
                    type="text"
                    value={editingProduct.embroideryType || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, embroideryType: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D8C3B5] rounded"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#8C6D58] uppercase mb-1">Base Fabric Material</label>
                  <input
                    type="text"
                    value={editingProduct.material || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, material: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D8C3B5] rounded"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#8C6D58] uppercase mb-1">Main Image URL</label>
                <input
                  type="text"
                  required
                  value={editingProduct.images?.[0] || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, images: [e.target.value] })}
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D8C3B5] rounded"
                />
              </div>

              <div>
                <label className="block font-bold text-[#8C6D58] uppercase mb-1">Product Description</label>
                <textarea
                  rows={3}
                  value={editingProduct.description || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  className="w-full p-2 bg-[#FAF8F5] border border-[#D8C3B5] rounded"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="featured-check"
                  checked={editingProduct.featured || false}
                  onChange={(e) => setEditingProduct({ ...editingProduct, featured: e.target.checked })}
                  className="accent-[#2C221E]"
                />
                <label htmlFor="featured-check" className="font-bold text-[#2C221E]">
                  Feature this item on Store Homepage & Header Banner
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#E8D8CE]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded text-gray-700 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-[#2C221E] hover:bg-[#8C6D58] text-white font-bold uppercase rounded shadow"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
