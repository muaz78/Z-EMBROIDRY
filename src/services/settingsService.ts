import { StoreSettings, AuditLog, GalleryProject } from '../types';
import { apiRequest } from './apiClient';

export interface AnalyticsSummary {
  totalRevenue: number;
  totalOrders: number;
  paidOrdersCount: number;
  avgOrderValue: number;
  customOrdersCount: number;
  customConvertedCount: number;
  activeProductsCount: number;
  lowStockProducts: any[];
}

export const settingsService = {
  async getSettings(): Promise<StoreSettings> {
    return apiRequest<StoreSettings>('/api/settings');
  },

  async updateSettings(settings: Partial<StoreSettings>): Promise<StoreSettings> {
    return apiRequest<StoreSettings>('/api/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
  },

  async getAnalytics(): Promise<AnalyticsSummary> {
    return apiRequest<AnalyticsSummary>('/api/analytics');
  },

  async getAuditLogs(): Promise<AuditLog[]> {
    return apiRequest<AuditLog[]>('/api/audit-logs');
  },

  async getGallery(): Promise<GalleryProject[]> {
    return apiRequest<GalleryProject[]>('/api/gallery');
  },

  async createGalleryProject(data: Partial<GalleryProject>): Promise<GalleryProject> {
    return apiRequest<GalleryProject>('/api/gallery', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};
