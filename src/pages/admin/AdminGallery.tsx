import React, { useState, useEffect } from 'react';
import { GalleryItem } from '../../types';
import { Plus, Trash2, Eye } from 'lucide-react';
import { apiRequest } from '../../services/apiClient';

export const AdminGallery: React.FC = () => {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<GalleryItem[]>('/api/gallery')
      .then(data => {
        setItems(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded-lg border border-[#E8D8CE] flex justify-between items-center">
        <h2 className="text-sm font-bold uppercase tracking-wider text-[#2C221E] flex items-center gap-2">
          <Eye className="w-4 h-4 text-[#8C6D58]" /> Lookbook Gallery ({items.length})
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map(item => (
          <div key={item.id} className="bg-white rounded-lg border border-[#E8D8CE] overflow-hidden p-3 space-y-2">
            <img src={item.imageUrl} alt="" className="w-full h-48 object-cover rounded bg-[#F4EFEA]" />
            <div>
              <span className="text-[10px] font-bold uppercase text-[#8C6D58]">{item.category}</span>
              <h3 className="font-serif font-bold text-xs text-[#2C221E]">{item.title}</h3>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
