import React from 'react';
import clsx from 'clsx';

export interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, className, hover = false }) => {
  return (
    <div
      className={clsx(
        'rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] shadow-lg',
        'transition-all duration-200 ease-out',
        'motion-reduce:transition-none',
        hover &&
          'hover:shadow-xl hover:-translate-y-0.5 motion-reduce:hover:transform-none cursor-pointer',
        className,
      )}
    >
      {children}
    </div>
  );
};
