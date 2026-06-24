import React, { useState, useCallback } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Alert } from '../ui/Alert';
import { Copy, Check, Eye, EyeOff } from 'lucide-react';
import type { ApiKeyWithSecret } from '../../types';

// ── Types ──────────────────────────────────────────────────────────────────

interface KeyRevealDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  apiKey: ApiKeyWithSecret | null;
}

// ── Component ──────────────────────────────────────────────────────────────

export const KeyRevealDialog: React.FC<KeyRevealDialogProps> = ({
  open,
  onOpenChange,
  apiKey,
}) => {
  const [copied, setCopied] = useState(false);
  const [visible, setVisible] = useState(false);

  const handleCopy = useCallback(async () => {
    if (!apiKey) return;
    try {
      await navigator.clipboard.writeText(apiKey.key);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may fail in insecure contexts — ignore silently
    }
  }, [apiKey]);

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) {
        setCopied(false);
        setVisible(false);
      }
      onOpenChange(nextOpen);
    },
    [onOpenChange],
  );

  const maskedKey = apiKey
    ? '•'.repeat(Math.max(apiKey.key.length - 8, 12)) + apiKey.key.slice(-8)
    : '';

  return (
    <Modal
      open={open}
      onOpenChange={handleOpenChange}
      title="Your New API Key"
      description="Copy this key now — you won't be able to see it again."
    >
      <div className="space-y-4">
        <Alert variant="warning">
          This key will only be shown once. Copy it now and store it securely.
        </Alert>

        <div className="relative">
          <div className="flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-raised)] p-3">
            <code className="flex-1 break-all font-mono text-sm text-[var(--color-foreground)] select-all">
              {visible ? apiKey?.key ?? '' : maskedKey}
            </code>
            <button
              type="button"
              onClick={() => setVisible((v) => !v)}
              className="shrink-0 rounded-lg p-1.5 text-[var(--color-foreground-muted)] hover:text-[var(--color-foreground)] hover:bg-[var(--color-surface)] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
              aria-label={visible ? 'Hide API key' : 'Show API key'}
            >
              {visible ? (
                <EyeOff size={16} aria-hidden="true" />
              ) : (
                <Eye size={16} aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="shrink-0 rounded-lg p-1.5 text-[var(--color-foreground-muted)] hover:text-[var(--color-foreground)] hover:bg-[var(--color-surface)] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
              aria-label={copied ? 'Copied' : 'Copy API key'}
            >
              {copied ? (
                <Check size={16} aria-hidden="true" className="text-emerald-400" />
              ) : (
                <Copy size={16} aria-hidden="true" />
              )}
            </button>
          </div>
          {copied && (
            <p className="mt-1.5 text-xs text-emerald-400" role="status">
              Copied to clipboard!
            </p>
          )}
        </div>

        <div className="flex justify-end pt-2">
          <Button variant="primary" onClick={() => handleOpenChange(false)}>
            Done
          </Button>
        </div>
      </div>
    </Modal>
  );
};
