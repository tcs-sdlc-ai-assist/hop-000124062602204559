import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import clsx from 'clsx';

export interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({
  open,
  onOpenChange,
  title,
  description,
  children,
}) => {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay
          className={clsx(
            'fixed inset-0 z-50',
            'bg-black/60 backdrop-blur-sm',
            'data-[state=open]:animate-in data-[state=open]:fade-in-0',
            'data-[state=closed]:animate-out data-[state=closed]:fade-out-0',
          )}
        />
        <Dialog.Content
          aria-labelledby="modal-title"
          aria-describedby={description ? 'modal-description' : undefined}
          className={clsx(
            'fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2',
            'w-full max-w-lg max-h-[85vh] overflow-y-auto',
            'rounded-2xl border border-[var(--color-border)]',
            'bg-[var(--color-surface)] shadow-2xl',
            'p-6 focus:outline-none',
            'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
            'data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95',
          )}
        >
          <Dialog.Title
            id="modal-title"
            className="text-lg font-semibold text-[var(--color-foreground)]"
          >
            {title}
          </Dialog.Title>
          {description && (
            <Dialog.Description
              id="modal-description"
              className="mt-1.5 text-sm text-[var(--color-foreground-muted)]"
            >
              {description}
            </Dialog.Description>
          )}
          <div className="mt-4">{children}</div>
          <Dialog.Close asChild>
            <button
              className={clsx(
                'absolute top-4 right-4 p-1.5 rounded-lg',
                'text-[var(--color-foreground-muted)] hover:text-[var(--color-foreground)]',
                'hover:bg-[var(--color-surface-raised)] transition-colors duration-150',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500',
              )}
              aria-label="Close"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
