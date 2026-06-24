// ---------------------------------------------------------------------------
// Hop — Theme Store (Zustand)
// Manages light/dark theme with localStorage persistence and OS fallback.
// Dark is the default (no class on <html>); 'light' class = light mode.
// ---------------------------------------------------------------------------

import { create } from 'zustand';

const THEME_KEY = 'hop-theme';

type Theme = 'dark' | 'light';

// ── State shape ────────────────────────────────────────────────────────────

interface ThemeState {
  theme: Theme;
}

// ── Actions ────────────────────────────────────────────────────────────────

interface ThemeActions {
  toggle: () => void;
  initialize: () => void;
}

// ── Helpers ────────────────────────────────────────────────────────────────

/** Apply the theme to the document root element. */
function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  if (theme === 'light') {
    root.classList.add('light');
  } else {
    root.classList.remove('light');
  }
}

/** Resolve the initial theme from localStorage or OS preference. */
function resolveInitialTheme(): Theme {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
  } catch {
    // localStorage may be unavailable (e.g. SSR or privacy mode)
  }

  // Fallback: OS preference — if light is explicitly preferred, use light;
  // otherwise default to dark.
  if (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-color-scheme: light)').matches
  ) {
    return 'light';
  }

  return 'dark';
}

// ── Store ──────────────────────────────────────────────────────────────────

export const useThemeStore = create<ThemeState & ThemeActions>()((set, get) => {
  // Resolve and apply theme immediately on store creation (before first paint)
  const initial = resolveInitialTheme();
  applyTheme(initial);

  return {
    theme: initial,

    // ── toggle ─────────────────────────────────────────────────────────────
    toggle: () => {
      const next: Theme = get().theme === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        // Silently ignore storage errors
      }
      applyTheme(next);
      set({ theme: next });
    },

    // ── initialize ─────────────────────────────────────────────────────────
    initialize: () => {
      const theme = resolveInitialTheme();
      applyTheme(theme);
      set({ theme });
    },
  };
});
