// ---------------------------------------------------------------------------
// Hop — Auth Store (Zustand)
// Manages authentication state: token, user, login/register/logout flows.
// ---------------------------------------------------------------------------

import { create } from 'zustand';
import { login as apiLogin, register as apiRegister } from '../api/client';
import type { User, LoginRequest, RegisterRequest } from '../types';

const AUTH_TOKEN_KEY = 'authToken';

// ── State shape ────────────────────────────────────────────────────────────

interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

// ── Actions ────────────────────────────────────────────────────────────────

interface AuthActions {
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
  initialize: () => void;
  clearError: () => void;
}

// ── Helpers ────────────────────────────────────────────────────────────────

/**
 * Decode the payload section of a JWT using atob and return a User object.
 * Returns null when the token is malformed or the payload is not valid JSON.
 */
function decodeUserFromToken(token: string): User | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    // Base64-url → standard Base64
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = atob(base64);
    const payload: Record<string, unknown> = JSON.parse(json);

    const id =
      typeof payload.sub === 'string'
        ? payload.sub
        : typeof payload.id === 'string'
          ? payload.id
          : '';
    const name = typeof payload.name === 'string' ? payload.name : '';
    const email = typeof payload.email === 'string' ? payload.email : '';

    if (!id) return null;

    return { id, name, email };
  } catch {
    return null;
  }
}

// ── Store ──────────────────────────────────────────────────────────────────

export const useAuthStore = create<AuthState & AuthActions>()((set) => ({
  // Initial state
  token: null,
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  // ── login ──────────────────────────────────────────────────────────────
  login: async (data: LoginRequest) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiLogin(data);
      localStorage.setItem(AUTH_TOKEN_KEY, response.token);
      set({
        token: response.token,
        user: response.user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Login failed. Please try again.';
      set({ isLoading: false, error: message });
    }
  },

  // ── register ───────────────────────────────────────────────────────────
  register: async (data: RegisterRequest) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiRegister(data);
      localStorage.setItem(AUTH_TOKEN_KEY, response.token);
      set({
        token: response.token,
        user: response.user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Registration failed. Please try again.';
      set({ isLoading: false, error: message });
    }
  },

  // ── logout ─────────────────────────────────────────────────────────────
  logout: () => {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    set({
      token: null,
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });
    window.location.href = '/';
  },

  // ── initialize ─────────────────────────────────────────────────────────
  initialize: () => {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (token) {
      const user = decodeUserFromToken(token);
      set({
        token,
        user,
        isAuthenticated: true,
      });
    }
  },

  // ── clearError ─────────────────────────────────────────────────────────
  clearError: () => {
    set({ error: null });
  },
}));
