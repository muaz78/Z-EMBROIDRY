// Generic API client helper for Z Embroidery services

export class ApiError extends Error {
  constructor(message: string, public code?: string, public status?: number) {
    super(message);
    this.name = 'ApiError';
  }
}

export function getAuthHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (typeof localStorage !== 'undefined') {
    const saved = localStorage.getItem('z_embroidery_user');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed?.token) {
          headers['Authorization'] = `Bearer ${parsed.token}`;
        }
      } catch {
        // Ignore parse errors
      }
    }
  }

  return headers;
}

export async function apiRequest<T>(endpoint: string, options?: RequestInit): Promise<T> {
  try {
    const authHeaders = getAuthHeaders();
    const response = await fetch(endpoint, {
      ...options,
      headers: {
        ...authHeaders,
        ...(options?.headers as Record<string, string> || {}),
      },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new ApiError(
        data.error || data.message || `Request failed with status ${response.status}`,
        data.code,
        response.status
      );
    }

    return data as T;
  } catch (err: any) {
    if (err instanceof ApiError) {
      throw err;
    }
    throw new ApiError(err.message || 'Network request failed');
  }
}
