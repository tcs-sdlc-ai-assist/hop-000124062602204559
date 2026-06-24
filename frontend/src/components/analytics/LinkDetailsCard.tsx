import React, { useState } from 'react';
import clsx from 'clsx';
import { Copy, Check, ExternalLink, Calendar, Clock } from 'lucide-react';
import type { Link } from '../../types/index';
import { Card } from '../ui/Card';
import { Skeleton } from '../ui/Skeleton';
import { StatusBadge } from '../ui/StatusBadge';

export interface LinkDetailsCardProps {
  link: Link | undefined;
  isLoading: boolean;
}

export const LinkDetailsCard: React.FC<LinkDetailsCardProps> = ({
  link,
  isLoading,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link.shortUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API not available — silently ignore
    }
  };

  const formatDate = (dateStr: string): string => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getLinkStatus = (l: Link): 'active' | 'inactive' | 'expired' => {
    if (l.expiresAt && new Date(l.expiresAt) < new Date()) return 'expired';
    return l.active ? 'active' : 'inactive';
  };

  if (isLoading) {
    return (
      <Card className="p-6">
        <div className="space-y-4">
          <Skeleton variant="text" className="h-6 w-48" />
          <Skeleton variant="text" className="h-4 w-96" />
          <div className="flex gap-4">
            <Skeleton variant="text" className="h-4 w-32" />
            <Skeleton variant="text" className="h-4 w-24" />
            <Skeleton variant="text" className="h-4 w-20" />
          </div>
        </div>
      </Card>
    );
  }

  if (!link) return null;

  return (
    <Card className="p-6">
      <div className="space-y-4">
        {/* Short URL + Copy */}
        <div className="flex items-center gap-3 flex-wrap">
          <a
            href={link.shortUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-lg font-semibold text-cyan-400 hover:text-cyan-300 transition-colors inline-flex items-center gap-1.5"
          >
            {link.shortUrl}
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={handleCopy}
            className={clsx(
              'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all duration-200',
              'border border-[var(--color-border)] hover:bg-[var(--color-surface-raised)]',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)]',
              'motion-reduce:transition-none',
              copied
                ? 'text-emerald-400 border-emerald-500/30'
                : 'text-[var(--color-foreground-muted)]',
            )}
            aria-label={copied ? 'Copied' : 'Copy short URL'}
          >
            {copied ? (
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <StatusBadge status={getLinkStatus(link)} />
        </div>

        {/* Long URL */}
        <p className="text-sm text-[var(--color-foreground-muted)] truncate max-w-2xl">
          {link.longUrl}
        </p>

        {/* Meta row */}
        <div className="flex items-center gap-5 flex-wrap text-xs text-[var(--color-foreground-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
            Created {formatDate(link.createdAt)}
          </span>

          {link.expiresAt && (
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              Expires {formatDate(link.expiresAt)}
            </span>
          )}

          <span className="font-semibold text-[var(--color-foreground)]">
            {link.clickCount.toLocaleString()} clicks
          </span>
        </div>

        {/* Tags */}
        {link.tags.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            {link.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
};
