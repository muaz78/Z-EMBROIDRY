import { Order, OrderStatus, PaymentStatus } from '../types';
import { apiRequest } from './apiClient';

export const orderService = {
  async getOrders(userId?: string): Promise<Order[]> {
    const url = userId ? `/api/orders?userId=${encodeURIComponent(userId)}` : '/api/orders';
    return apiRequest<Order[]>(url);
  },

  async getTrackOrder(codeOrNumber: string): Promise<Order> {
    return apiRequest<Order>(`/api/orders/track/${encodeURIComponent(codeOrNumber.trim())}`);
  },

  async createOrder(orderData: Partial<Order>): Promise<Order> {
    return apiRequest<Order>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  },

  async updateOrderStatus(
    orderId: string,
    payload: {
      status: OrderStatus;
      paymentStatus?: PaymentStatus;
      trackingCarrier?: string;
      trackingNumber?: string;
      trackingUrl?: string;
    }
  ): Promise<Order> {
    return apiRequest<Order>(`/api/orders/${orderId}/status`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },
};
