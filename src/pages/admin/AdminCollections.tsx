import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Eye } from 'lucide-react';
import { Collection } from '../../types';
import { apiRequest } from '../../services/apiClient';

export const AdminCollections: React.FC = () => {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCollections = () => {
    setLoading(true);
    apiRequest<Collection[]>('/api/collections')
      .then(data => {
        setCollections(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchCollections();
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded-lg border border-[#E8D8CE] flex justify-between items-center">
        <h2 className="text-sm font-bold uppercase tracking-wider text-[#2C221E] flex items-center gap-2">
          <Eye className="w-4 h-4 text-[#8C6D58]" /> Curated Collections ({collections.length})
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {collections.map(col => (
          <div key={col.id} className="bg-white rounded-lg border border-[#E8D8CE] overflow-hidden shadow-sm space-y-3 p-4">
            <img src={col.bannerImage} alt="" className="w-full h-40 object-cover rounded bg-[#F4EFEA]" />
            <div>
              <h3 className="font-serif font-bold text-[#2C221E]">{col.title}</h3>
              <p className="text-xs text-[#68584E] line-clamp-2 mt-1">{col.description}</p>
            </div>
            <p className="text-[10px] font-mono text-[#8C6D58]">Slug: {col.slug}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
