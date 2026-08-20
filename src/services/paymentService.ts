import { Order } from '../types';
import { apiRequest } from './apiClient';

export interface CreatePaymentOrderResponse {
  id: string;
  entity: string;
  amount: number;
  currency: string;
  receipt: string;
  keyId: string;
  status: string;
}

export interface VerifyPaymentPayload {
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  orderData: Partial<Order>;
}

export interface VerifyPaymentResponse {
  success: boolean;
  order?: Order;
  error?: string;
}

export const paymentService = {
  async createPaymentOrder(amount: number, receipt?: string): Promise<CreatePaymentOrderResponse> {
    return apiRequest<CreatePaymentOrderResponse>('/api/payment/create-order', {
      method: 'POST',
      body: JSON.stringify({ amount, receipt }),
    });
  },

  async verifyPayment(payload: VerifyPaymentPayload): Promise<VerifyPaymentResponse> {
    return apiRequest<VerifyPaymentResponse>('/api/payment/verify', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};
