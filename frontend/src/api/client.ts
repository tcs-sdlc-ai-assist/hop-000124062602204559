// ---------------------------------------------------------------------------
// Hop — API Client
// Central fetch wrapper and typed endpoint functions.
// ---------------------------------------------------------------------------

import type {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  CreateLinkRequest,
  EditLinkRequest,
  Link,
  PaginatedLinks,
  LinkAnalytics,
  CreateApiKeyRequest,
  ApiKey,
  ApiKeyWithSecret,
} from '../types/index';

// ── Base configuration ────────────────────────────────────────────────────

const BASE_URL: string =
  import.meta.env.VITE_API_URL ?? 'http://localhost:5000';
const API_BASE: string = `${BASE_URL}/api/v1`;
const AUTH_TOKEN_KEY = 'authToken';

// ── Core fetch wrapper ────────────────────────────────────────────────────

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const headers = new Headers(options?.headers);

  // Set JSON content-type unless caller already set it (e.g. for blob requests)
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  // Attach bearer token when available
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  // ── Error handling ────────────────────────────────────────────────────

  if (!response.ok) {
    // 401 interceptor — skip auth endpoints so login/register errors
    // propagate to the caller for inline display.
    if (response.status === 401 && !path.startsWith('/auth/')) {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      window.location.href = '/login';
    }

    // Parse the error body and throw
    let errorMessage = 'An unexpected error occurred';
    try {
      const errorBody = await response.json();
      if (errorBody && typeof errorBody.error === 'string') {
        errorMessage = errorBody.error;
      }
    } catch {
      // Response body was not JSON — keep the default message
    }
    throw new Error(errorMessage);
  }

  // 204 No Content — return undefined cast to T (void endpoints)
  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

// ── Auth ──────────────────────────────────────────────────────────────────

export async function login(data: LoginRequest): Promise<AuthResponse> {
  return apiFetch<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function register(data: RegisterRequest): Promise<AuthResponse> {
  return apiFetch<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

// ── Links ─────────────────────────────────────────────────────────────────

export async function createLink(data: CreateLinkRequest): Promise<Link> {
  return apiFetch<Link>('/links', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getLinks(
  page?: number,
  pageSize?: number,
  tag?: string,
): Promise<PaginatedLinks> {
  const params = new URLSearchParams();
  if (page !== undefined) params.set('page', String(page));
  if (pageSize !== undefined) params.set('pageSize', String(pageSize));
  if (tag !== undefined && tag !== '') params.set('tag', tag);

  const query = params.toString();
  return apiFetch<PaginatedLinks>(`/links${query ? `?${query}` : ''}`);
}

export async function getLink(id: string): Promise<Link> {
  return apiFetch<Link>(`/links/${encodeURIComponent(id)}`);
}

export async function updateLink(
  id: string,
  data: EditLinkRequest,
): Promise<Link> {
  return apiFetch<Link>(`/links/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function deleteLink(id: string): Promise<void> {
  return apiFetch<void>(`/links/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function getLinkStats(
  id: string,
  from?: string,
  to?: string,
): Promise<LinkAnalytics> {
  const params = new URLSearchParams();
  if (from !== undefined && from !== '') params.set('from', from);
  if (to !== undefined && to !== '') params.set('to', to);

  const query = params.toString();
  return apiFetch<LinkAnalytics>(
    `/links/${encodeURIComponent(id)}/stats${query ? `?${query}` : ''}`,
  );
}

export async function getLinkQR(id: string): Promise<Blob> {
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  const headers: HeadersInit = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(
    `${API_BASE}/links/${encodeURIComponent(id)}/qr`,
    { headers },
  );

  if (!response.ok) {
    // 401 interceptor for non-auth paths
    if (response.status === 401) {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      window.location.href = '/login';
    }

    let errorMessage = 'Failed to fetch QR code';
    try {
      const errorBody = await response.json();
      if (errorBody && typeof errorBody.error === 'string') {
        errorMessage = errorBody.error;
      }
    } catch {
      // Not JSON
    }
    throw new Error(errorMessage);
  }

  return response.blob();
}

// ── API Keys ──────────────────────────────────────────────────────────────

export async function createApiKey(
  data: CreateApiKeyRequest,
): Promise<ApiKeyWithSecret> {
  return apiFetch<ApiKeyWithSecret>('/keys', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getApiKeys(): Promise<{ keys: ApiKey[] }> {
  return apiFetch<{ keys: ApiKey[] }>('/keys');
}

export async function deleteApiKey(id: string): Promise<void> {
  return apiFetch<void>(`/keys/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
