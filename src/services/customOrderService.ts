import { CustomOrder, CustomOrderStatus, CustomQuote } from '../types';
import { apiRequest } from './apiClient';

export const customOrderService = {
  async getCustomOrders(userId?: string): Promise<CustomOrder[]> {
    const url = userId ? `/api/custom-orders?userId=${encodeURIComponent(userId)}` : '/api/custom-orders';
    return apiRequest<CustomOrder[]>(url);
  },

  async getCustomOrderById(id: string): Promise<CustomOrder> {
    return apiRequest<CustomOrder>(`/api/custom-orders/${id}`);
  },

  async submitCustomOrder(data: Partial<CustomOrder>): Promise<CustomOrder> {
    return apiRequest<CustomOrder>('/api/custom-orders', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async updateStatus(id: string, status: CustomOrderStatus): Promise<CustomOrder> {
    return apiRequest<CustomOrder>(`/api/custom-orders/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  },

  async sendQuote(id: string, quoteData: Partial<CustomQuote>): Promise<CustomOrder> {
    return apiRequest<CustomOrder>(`/api/custom-orders/${id}/quote`, {
      method: 'POST',
      body: JSON.stringify(quoteData),
    });
  },

  async respondToQuote(id: string, response: 'ACCEPT' | 'REJECT' | 'REQUEST_CHANGES', message?: string): Promise<CustomOrder> {
    return apiRequest<CustomOrder>(`/api/custom-orders/${id}/respond-quote`, {
      method: 'POST',
      body: JSON.stringify({ response, message }),
    });
  },

  async addMessage(id: string, messageData: { sender: 'CUSTOMER' | 'ADMIN'; senderName: string; message: string }): Promise<CustomOrder> {
    return apiRequest<CustomOrder>(`/api/custom-orders/${id}/message`, {
      method: 'POST',
      body: JSON.stringify(messageData),
    });
  },
};
