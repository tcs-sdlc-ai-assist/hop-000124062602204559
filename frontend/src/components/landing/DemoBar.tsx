import React, { useState } from 'react';
import clsx from 'clsx';
import { Link2, Copy, Check, AlertCircle } from 'lucide-react';
import { Button } from '../ui/Button';
import { createLink } from '../../api/client';
import { useDemoRateLimit } from '../../hooks/useDemoRateLimit';
import { ErrorBoundary } from './ErrorBoundary';
import type { Link as HopLink } from '../../types/index';

interface DemoBarInnerProps {
  className?: string;
}

const DemoBarInner: React.FC<DemoBarInnerProps> = ({ className }) => {
  const [url, setUrl] = useState('');
  const [result, setResult] = useState<HopLink | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const { canSubmit, remainingAttempts, recordAttempt } = useDemoRateLimit();

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setError(null);
    setResult(null);

    const trimmed = url.trim();
    if (!trimmed) {
      setError('Please enter a URL');
      return;
    }

    if (!canSubmit) {
      setError('Rate limit reached. Please wait a few minutes and try again.');
      return;
    }

    setIsLoading(true);
    try {
      const link = await createLink({ longUrl: trimmed });
      setResult(link);
      recordAttempt();
      setUrl('');
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to shorten URL';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async (): Promise<void> => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.shortUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback: select text for manual copy
      setError('Failed to copy — please copy manually');
    }
  };

  return (
    <div className={clsx('w-full max-w-2xl mx-auto', className)}>
      <form onSubmit={handleSubmit} className="relative">
        {/* Gradient glow border effect */}
        <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-2xl opacity-50 blur-sm motion-reduce:blur-none" />

        <div className="relative flex items-center gap-2 bg-[var(--color-surface)] rounded-2xl p-2 border border-[var(--color-border)]">
          <Link2
            size={20}
            className="ml-2 shrink-0 text-[var(--color-foreground-muted)]"
            aria-hidden="true"
          />
          <label htmlFor="demo-url-input" className="sr-only">
            Enter a URL to shorten
          </label>
          <input
            id="demo-url-input"
            type="url"
            value={url}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setUrl(e.target.value)
            }
            placeholder="Paste a long URL here…"
            disabled={isLoading}
            className="flex-1 bg-transparent border-none outline-none text-sm text-[var(--color-foreground)] placeholder:text-[var(--color-foreground-muted)]/60 focus:ring-0 p-1"
          />
          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={isLoading}
            disabled={!canSubmit}
          >
            Shorten
          </Button>
        </div>
      </form>

      {/* Rate limit info */}
      {!canSubmit && (
        <p className="text-xs text-[var(--color-foreground-muted)] text-center mt-2">
          Rate limit reached ({remainingAttempts} remaining). Try again shortly.
        </p>
      )}
      {canSubmit && remainingAttempts < MAX_DISPLAY_THRESHOLD && (
        <p className="text-xs text-[var(--color-foreground-muted)] text-center mt-2">
          {remainingAttempts} free shortens remaining
        </p>
      )}

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 mt-3 px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400"
        >
          <AlertCircle size={16} aria-hidden="true" className="shrink-0" />
          {error}
        </div>
      )}

      {/* Result */}
      {result && (
        <div className="mt-3 flex items-center gap-2 px-4 py-3 rounded-xl bg-[var(--color-surface-raised)] border border-[var(--color-border)]">
          <span className="flex-1 text-sm font-medium text-cyan-400 truncate">
            {result.shortUrl}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            aria-label={copied ? 'Copied' : 'Copy short URL'}
            className={clsx(
              'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors duration-150',
              copied
                ? 'bg-green-500/15 text-green-400'
                : 'bg-[var(--color-surface)] text-[var(--color-foreground-muted)] hover:text-[var(--color-foreground)] hover:bg-[var(--color-surface)]/80',
            )}
          >
            {copied ? (
              <>
                <Check size={14} aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy size={14} aria-hidden="true" />
                Copy
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
};

const MAX_DISPLAY_THRESHOLD = 4;

interface DemoBarProps {
  className?: string;
}

export const DemoBar: React.FC<DemoBarProps> = ({ className }) => {
  return (
    <ErrorBoundary>
      <DemoBarInner className={className} />
    </ErrorBoundary>
  );
};
