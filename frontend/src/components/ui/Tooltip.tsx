import React from 'react';
import * as RadixTooltip from '@radix-ui/react-tooltip';
import clsx from 'clsx';

export interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
}

export const Tooltip: React.FC<TooltipProps> = ({
  content,
  children,
  side = 'top',
}) => {
  return (
    <RadixTooltip.Provider delayDuration={200}>
      <RadixTooltip.Root>
        <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
        <RadixTooltip.Portal>
          <RadixTooltip.Content
            side={side}
            sideOffset={6}
            className={clsx(
              'z-50 px-3 py-1.5 text-xs font-medium rounded-lg shadow-lg',
              'bg-[var(--color-surface-raised)] text-[var(--color-foreground)] border border-[var(--color-border)]',
              'animate-in fade-in-0 zoom-in-95 duration-150',
              'motion-reduce:animate-none',
            )}
          >
            {content}
            <RadixTooltip.Arrow className="fill-[var(--color-surface-raised)]" />
          </RadixTooltip.Content>
        </RadixTooltip.Portal>
      </RadixTooltip.Root>
    </RadixTooltip.Provider>
  );
};
