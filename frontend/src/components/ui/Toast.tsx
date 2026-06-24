import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import clsx from 'clsx';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';

// ── Types ──────────────────────────────────────────────────────────────────

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

export interface ToastMessage {
  id: string;
  variant: ToastVariant;
  title: string;
  description?: string;
}

interface ToastContextValue {
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;
}

// ── Context ────────────────────────────────────────────────────────────────

const ToastContext = createContext<ToastContextValue | null>(null);

export const useToast = (): ToastContextValue => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
};

// ── Variant config ─────────────────────────────────────────────────────────

const variantConfig: Record<
  ToastVariant,
  { icon: React.ElementType; colors: string }
> = {
  success: {
    icon: CheckCircle,
    colors: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
  },
  error: {
    icon: XCircle,
    colors: 'border-red-500/30 bg-red-500/10 text-red-400',
  },
  warning: {
    icon: AlertTriangle,
    colors: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
  },
  info: {
    icon: Info,
    colors: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-400',
  },
};

// ── Single Toast ───────────────────────────────────────────────────────────

interface ToastItemProps {
  toast: ToastMessage;
  onDismiss: (id: string) => void;
}

const ToastItem: React.FC<ToastItemProps> = ({ toast, onDismiss }) => {
  const config = variantConfig[toast.variant];
  const Icon = config.icon;

  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), 5000);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  return (
    <div
      className={clsx(
        'flex items-start gap-3 w-80 p-4 rounded-xl border shadow-lg',
        'bg-[var(--color-surface)] border-[var(--color-border)]',
        'animate-in slide-in-from-right-full fade-in-0 duration-300',
        'motion-reduce:animate-none',
      )}
      role="alert"
    >
      <span className={config.colors}>
        <Icon size={20} aria-hidden={true} />
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-[var(--color-foreground)]">
          {toast.title}
        </p>
        {toast.description && (
          <p className="mt-0.5 text-xs text-[var(--color-foreground-muted)]">
            {toast.description}
          </p>
        )}
      </div>
      <button
        onClick={() => onDismiss(toast.id)}
        className="shrink-0 p-0.5 rounded text-[var(--color-foreground-muted)] hover:text-[var(--color-foreground)] transition-colors"
        aria-label="Dismiss notification"
      >
        <X size={14} aria-hidden={true} />
      </button>
    </div>
  );
};

// ── Provider ───────────────────────────────────────────────────────────────

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const counterRef = useRef(0);

  const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    counterRef.current += 1;
    const id = `toast-${counterRef.current}-${Date.now()}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2"
      >
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onDismiss={removeToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
};
