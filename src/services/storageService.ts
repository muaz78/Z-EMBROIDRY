import { apiRequest } from './apiClient';

export interface UploadResponse {
  url: string;
  error?: string;
}

export const storageService = {
  async uploadFile(filename: string, fileData: string): Promise<UploadResponse> {
    return apiRequest<UploadResponse>('/api/upload', {
      method: 'POST',
      body: JSON.stringify({ filename, fileData }),
    });
  },
};
