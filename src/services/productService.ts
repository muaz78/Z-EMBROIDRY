import { Product, Collection } from '../types';
import { apiRequest } from './apiClient';

export interface ProductFilters {
  category?: string;
  collection?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
}

export const productService = {
  async getProducts(filters?: ProductFilters): Promise<Product[]> {
    const params = new URLSearchParams();
    if (filters?.category) params.append('category', filters.category);
    if (filters?.collection) params.append('collection', filters.collection);
    if (filters?.search) params.append('search', filters.search);
    if (filters?.minPrice !== undefined) params.append('minPrice', String(filters.minPrice));
    if (filters?.maxPrice !== undefined) params.append('maxPrice', String(filters.maxPrice));
    if (filters?.sort) params.append('sort', filters.sort);

    const query = params.toString();
    const url = `/api/products${query ? `?${query}` : ''}`;
    return apiRequest<Product[]>(url);
  },

  async getProductBySlug(slug: string): Promise<Product> {
    return apiRequest<Product>(`/api/products/${slug}`);
  },

  async createProduct(productData: Partial<Product>): Promise<Product> {
    return apiRequest<Product>('/api/products', {
      method: 'POST',
      body: JSON.stringify(productData),
    });
  },

  async updateProduct(id: string, productData: Partial<Product>): Promise<Product> {
    return apiRequest<Product>(`/api/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(productData),
    });
  },

  async deleteProduct(id: string): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(`/api/products/${id}`, {
      method: 'DELETE',
    });
  },

  async getCollections(): Promise<Collection[]> {
    return apiRequest<Collection[]>('/api/collections');
  },

  async createCollection(collectionData: Partial<Collection>): Promise<Collection> {
    return apiRequest<Collection>('/api/collections', {
      method: 'POST',
      body: JSON.stringify(collectionData),
    });
  },

  async updateCollection(id: string, collectionData: Partial<Collection>): Promise<Collection> {
    return apiRequest<Collection>(`/api/collections/${id}`, {
      method: 'PUT',
      body: JSON.stringify(collectionData),
    });
  },
};
