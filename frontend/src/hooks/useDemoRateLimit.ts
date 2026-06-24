import { useState, useCallback, useEffect } from 'react';

const STORAGE_KEY = 'hop_demo_attempts';
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 10 * 60 * 1000; // 10 minutes

interface DemoRateLimitState {
  canSubmit: boolean;
  remainingAttempts: number;
  resetTime: Date | null;
}

interface StoredAttempt {
  ts: number;
}

function getStoredAttempts(): StoredAttempt[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: StoredAttempt[] = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const now = Date.now();
    return parsed.filter((a) => now - a.ts < WINDOW_MS);
  } catch {
    return [];
  }
}

function saveAttempts(attempts: StoredAttempt[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(attempts));
  } catch {
    // localStorage may be full or unavailable — silently ignore
  }
}

export function useDemoRateLimit(): DemoRateLimitState & {
  recordAttempt: () => void;
} {
  const [state, setState] = useState<DemoRateLimitState>(() => {
    const attempts = getStoredAttempts();
    const remaining = Math.max(0, MAX_ATTEMPTS - attempts.length);
    const oldest = attempts.length > 0 ? attempts[0] : null;
    return {
      canSubmit: remaining > 0,
      remainingAttempts: remaining,
      resetTime: oldest ? new Date(oldest.ts + WINDOW_MS) : null,
    };
  });

  // Refresh state periodically so the UI updates when the window expires
  useEffect(() => {
    const interval = setInterval(() => {
      const attempts = getStoredAttempts();
      const remaining = Math.max(0, MAX_ATTEMPTS - attempts.length);
      const oldest = attempts.length > 0 ? attempts[0] : null;
      setState({
        canSubmit: remaining > 0,
        remainingAttempts: remaining,
        resetTime: oldest ? new Date(oldest.ts + WINDOW_MS) : null,
      });
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const recordAttempt = useCallback(() => {
    const attempts = getStoredAttempts();
    attempts.push({ ts: Date.now() });
    saveAttempts(attempts);
    const remaining = Math.max(0, MAX_ATTEMPTS - attempts.length);
    const oldest = attempts[0];
    setState({
      canSubmit: remaining > 0,
      remainingAttempts: remaining,
      resetTime: oldest ? new Date(oldest.ts + WINDOW_MS) : null,
    });
  }, []);

  return { ...state, recordAttempt };
}
