export interface IUser {
  _id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
}

export interface ILink {
  _id: string;
  userId: string;
  slug: string;
  longUrl: string;
  title?: string;
  tags: string[];
  active: boolean;
  expiresAt?: Date;
  clickCount: number;
  createdAt: Date;
}

export interface IClick {
  _id: string;
  linkId: string;
  ts: Date;
  referrer: string;
  country: string;
  device: "desktop" | "mobile" | "tablet" | "other";
  browser: string;
}

export interface IApiKey {
  _id: string;
  userId: string;
  keyHash: string;
  label: string;
  createdAt: Date;
}

export interface CreateLinkInput {
  longUrl: string;
  customAlias?: string;
  tags?: string[];
  expiresAt?: string;
}

export interface EditLinkInput {
  tags?: string[];
  expiresAt?: string;
  active?: boolean;
  title?: string;
}

export interface CreateApiKeyInput {
  label: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface LinkAnalytics {
  clicks: { date: string; count: number }[];
  referrers: { name: string; count: number }[];
  devices: { name: string; count: number }[];
  countries: { name: string; count: number }[];
  totalClicks: number;
}

export interface PaginatedResponse<T> {
  links: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface AuthPayload {
  userId: string;
  email: string;
}
