// ---------------------------------------------------------------------------
// Hop — Shared TypeScript types
// Single source of truth for all API request/response shapes.
// ---------------------------------------------------------------------------

// ── Data types ─────────────────────────────────────────────────────────────

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Link {
  id: string;
  slug: string;
  shortUrl: string;
  longUrl: string;
  title?: string;
  tags: string[];
  active: boolean;
  expiresAt?: string;
  clickCount: number;
  createdAt: string;
}

export interface ApiKey {
  id: string;
  label: string;
  createdAt: string;
}

export interface ApiKeyWithSecret extends ApiKey {
  key: string;
}

export interface ClickDataPoint {
  date: string;
  count: number;
}

export interface ReferrerData {
  name: string;
  count: number;
}

export interface DeviceData {
  name: string;
  count: number;
}

export interface CountryData {
  name: string;
  count: number;
}

export interface LinkAnalytics {
  clicks: ClickDataPoint[];
  referrers: ReferrerData[];
  devices: DeviceData[];
  countries: CountryData[];
  totalClicks: number;
}

// ── Request types ──────────────────────────────────────────────────────────

export interface CreateLinkRequest {
  longUrl: string;
  customAlias?: string;
  tags?: string[];
  expiresAt?: string;
}

export interface EditLinkRequest {
  tags?: string[];
  expiresAt?: string | null;
  active?: boolean;
  title?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface CreateApiKeyRequest {
  label: string;
}

// ── Response types ─────────────────────────────────────────────────────────

export interface AuthResponse {
  token: string;
  user: User;
}

export interface PaginatedLinks {
  links: Link[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ApiErrorResponse {
  error: string;
  details?: unknown;
}
