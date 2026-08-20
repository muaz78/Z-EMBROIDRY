import { Coupon } from '../types';
import { apiRequest } from './apiClient';

export interface ValidateCouponResponse {
  valid: boolean;
  code: string;
  discountType: 'PERCENTAGE' | 'FIXED';
  discountValue: number;
  maxDiscount?: number;
  error?: string;
}

export const couponService = {
  async getCoupons(): Promise<Coupon[]> {
    return apiRequest<Coupon[]>('/api/coupons');
  },

  async validateCoupon(code: string, cartTotal: number): Promise<ValidateCouponResponse> {
    return apiRequest<ValidateCouponResponse>('/api/coupons/validate', {
      method: 'POST',
      body: JSON.stringify({ code, cartTotal }),
    });
  },

  async createCoupon(data: Partial<Coupon>): Promise<Coupon> {
    return apiRequest<Coupon>('/api/coupons', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};
