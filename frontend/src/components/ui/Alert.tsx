import React from 'react';
import clsx from 'clsx';
import { Info, CheckCircle, AlertTriangle, XCircle, X } from 'lucide-react';

export interface AlertProps {
  variant?: 'info' | 'success' | 'warning' | 'error';
  title?: string;
  children: React.ReactNode;
  onClose?: () => void;
}

const variantConfig: Record<
  NonNullable<AlertProps['variant']>,
  { icon: React.ElementType; styles: string }
> = {
  info: {
    icon: Info,
    styles: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-400',
  },
  success: {
    icon: CheckCircle,
    styles: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
  },
  warning: {
    icon: AlertTriangle,
    styles: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
  },
  error: {
    icon: XCircle,
    styles: 'border-red-500/30 bg-red-500/10 text-red-400',
  },
};

export const Alert: React.FC<AlertProps> = ({
  variant = 'info',
  title,
  children,
  onClose,
}) => {
  const config = variantConfig[variant];
  const Icon = config.icon;

  return (
    <div
      role="alert"
      className={clsx(
        'flex items-start gap-3 p-4 rounded-xl border',
        config.styles,
      )}
    >
      <Icon size={20} aria-hidden={true} />
      <div className="flex-1 min-w-0">
        {title && (
          <p className="text-sm font-semibold text-[var(--color-foreground)]">
            {title}
          </p>
        )}
        <div className="text-sm text-[var(--color-foreground-muted)]">
          {children}
        </div>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="shrink-0 p-0.5 rounded text-[var(--color-foreground-muted)] hover:text-[var(--color-foreground)] transition-colors"
          aria-label="Dismiss alert"
        >
          <X size={16} aria-hidden={true} />
        </button>
      )}
    </div>
  );
};
