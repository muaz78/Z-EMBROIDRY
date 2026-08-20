import { Review } from '../types';
import { apiRequest } from './apiClient';

export const reviewService = {
  async getReviews(productId?: string): Promise<Review[]> {
    const url = productId ? `/api/reviews?productId=${encodeURIComponent(productId)}` : '/api/reviews';
    return apiRequest<Review[]>(url);
  },

  async submitReview(reviewData: Partial<Review>): Promise<Review> {
    return apiRequest<Review>('/api/reviews', {
      method: 'POST',
      body: JSON.stringify(reviewData),
    });
  },

  async approveReview(id: string, isApproved: boolean): Promise<Review> {
    return apiRequest<Review>(`/api/reviews/${id}/approve`, {
      method: 'PUT',
      body: JSON.stringify({ isApproved }),
    });
  },
};
