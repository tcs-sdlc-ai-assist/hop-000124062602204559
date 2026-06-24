import React from 'react';
import clsx from 'clsx';

export interface StatusBadgeProps {
  status: 'active' | 'inactive' | 'expired' | 'error';
  children?: React.ReactNode;
}

const statusStyles: Record<StatusBadgeProps['status'], string> = {
  active: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
  inactive: 'bg-slate-500/15 text-slate-400 border-slate-500/20',
  expired: 'bg-amber-500/15 text-amber-400 border-amber-500/20',
  error: 'bg-red-500/15 text-red-400 border-red-500/20',
};

const statusLabels: Record<StatusBadgeProps['status'], string> = {
  active: 'Active',
  inactive: 'Inactive',
  expired: 'Expired',
  error: 'Error',
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, children }) => {
  return (
    <span
      role="status"
      className={clsx(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border',
        statusStyles[status],
      )}
    >
      <span
        className={clsx(
          'w-1.5 h-1.5 rounded-full',
          status === 'active' && 'bg-emerald-400',
          status === 'inactive' && 'bg-slate-400',
          status === 'expired' && 'bg-amber-400',
          status === 'error' && 'bg-red-400',
        )}
        aria-hidden="true"
      />
      {children ?? statusLabels[status]}
    </span>
  );
};
