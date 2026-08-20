import React, { useState, useEffect } from 'react';
import { Star, Check, Trash2 } from 'lucide-react';
import { Review } from '../../types';
import { apiRequest } from '../../services/apiClient';

export const AdminReviews: React.FC = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchReviews = () => {
    setLoading(true);
    apiRequest<Review[]>('/api/reviews')
      .then(data => {
        setReviews(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleApprove = async (id: string, isApproved: boolean) => {
    try {
      await apiRequest(`/api/reviews/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ isApproved })
      });
      fetchReviews();
    } catch (err: any) {
      alert(err.message || 'Failed to update review approval');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiRequest(`/api/reviews/${id}`, { method: 'DELETE' });
      fetchReviews();
    } catch (err: any) {
      alert(err.message || 'Failed to delete review');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded-lg border border-[#E8D8CE]">
        <h2 className="text-sm font-bold uppercase tracking-wider text-[#2C221E]">
          Customer Reviews Moderation ({reviews.length})
        </h2>
      </div>

      <div className="space-y-3">
        {reviews.map(rev => (
          <div key={rev.id} className="bg-white p-4 rounded-lg border border-[#E8D8CE] flex justify-between items-start gap-4 text-xs">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-bold text-[#2C221E]">{rev.customerName}</span>
                <span className="text-[10px] text-[#8C6D58]">({rev.productName})</span>
                <div className="flex text-[#D4AF37]">
                  {[...Array(rev.rating)].map((_, i) => <Star key={i} className="w-3 h-3 fill-current" />)}
                </div>
              </div>
              <p className="text-[#68584E] italic">"{rev.comment}"</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleApprove(rev.id, !rev.isApproved)}
                className={`px-3 py-1 rounded text-[10px] font-bold ${
                  rev.isApproved ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
                }`}
              >
                {rev.isApproved ? 'Approved' : 'Approve'}
              </button>
              <button
                onClick={() => handleDelete(rev.id)}
                className="p-1 text-red-600 hover:bg-red-50 rounded"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
