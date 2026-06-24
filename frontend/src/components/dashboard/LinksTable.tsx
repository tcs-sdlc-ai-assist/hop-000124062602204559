import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import {
  Copy,
  Check,
  ExternalLink,
  BarChart3,
  ToggleLeft,
  ToggleRight,
  Trash2,
} from 'lucide-react';
import { DataTable } from '../ui/DataTable';
import { StatusBadge } from '../ui/StatusBadge';
import { Button } from '../ui/Button';
import { useToast } from '../ui/Toast';
import { updateLink, deleteLink } from '../../api/client';
import type { Link } from '../../types';
import type { Column } from '../ui/DataTable';

// ── Types ──────────────────────────────────────────────────────────────────

interface LinksTableProps {
  links: Link[];
  isLoading: boolean;
  onPageChange: (page: number) => void;
  page: number;
  pageSize: number;
  total: number;
  onRefresh: () => void;
}

// ── Helpers ────────────────────────────────────────────────────────────────

function formatRelativeDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (diffSec < 60) return 'just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDay < 30) return `${diffDay}d ago`;
  return date.toLocaleDateString();
}

function getLinkStatus(link: Link): 'active' | 'inactive' | 'expired' {
  if (link.expiresAt && new Date(link.expiresAt) < new Date()) {
    return 'expired';
  }
  return link.active ? 'active' : 'inactive';
}

function truncateUrl(url: string, maxLen = 40): string {
  if (url.length <= maxLen) return url;
  return `${url.slice(0, maxLen)}…`;
}

// ── Component ──────────────────────────────────────────────────────────────

export const LinksTable: React.FC<LinksTableProps> = ({
  links,
  isLoading,
  onPageChange,
  page,
  pageSize,
  total,
  onRefresh,
}) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleCopy = useCallback(
    async (shortUrl: string, linkId: string) => {
      try {
        await navigator.clipboard.writeText(shortUrl);
        setCopiedId(linkId);
        addToast({ variant: 'success', title: 'Copied to clipboard' });
        setTimeout(() => setCopiedId(null), 2000);
      } catch {
        addToast({ variant: 'error', title: 'Failed to copy' });
      }
    },
    [addToast],
  );

  const handleToggle = useCallback(
    async (link: Link) => {
      setTogglingId(link.id);
      try {
        await updateLink(link.id, { active: !link.active });
        await queryClient.invalidateQueries({ queryKey: ['links'] });
        addToast({
          variant: 'success',
          title: link.active ? 'Link disabled' : 'Link enabled',
        });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to update link';
        addToast({ variant: 'error', title: message });
      } finally {
        setTogglingId(null);
      }
    },
    [addToast, queryClient],
  );

  const handleDelete = useCallback(
    async (link: Link) => {
      setDeletingId(link.id);
      try {
        await deleteLink(link.id);
        await queryClient.invalidateQueries({ queryKey: ['links'] });
        addToast({ variant: 'success', title: 'Link deleted' });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to delete link';
        addToast({ variant: 'error', title: message });
      } finally {
        setDeletingId(null);
      }
    },
    [addToast, queryClient],
  );

  // ── Column definitions ──────────────────────────────────────────────────

  const columns: Column<Link>[] = [
    {
      header: 'Short URL',
      accessor: 'shortUrl',
      render: (row) => (
        <div className="flex items-center gap-2">
          <a
            href={row.shortUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-400 hover:text-cyan-300 font-medium transition-colors inline-flex items-center gap-1"
          >
            {row.slug}
            <ExternalLink size={12} aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={() => handleCopy(row.shortUrl, row.id)}
            className="p-1 rounded-md text-[var(--color-foreground-muted)] hover:text-[var(--color-foreground)] hover:bg-[var(--color-surface-raised)] transition-colors"
            aria-label={`Copy short URL for ${row.slug}`}
          >
            {copiedId === row.id ? (
              <Check size={14} aria-hidden="true" className="text-emerald-400" />
            ) : (
              <Copy size={14} aria-hidden="true" />
            )}
          </button>
        </div>
      ),
    },
    {
      header: 'Long URL',
      accessor: 'longUrl',
      render: (row) => (
        <span
          className="text-[var(--color-foreground-muted)] text-xs"
          title={row.longUrl}
        >
          {truncateUrl(row.longUrl)}
        </span>
      ),
    },
    {
      header: 'Clicks',
      accessor: 'clickCount',
      sortable: true,
      render: (row) => (
        <span className="font-semibold text-[var(--color-foreground)]">
          {row.clickCount.toLocaleString()}
        </span>
      ),
    },
    {
      header: 'Status',
      accessor: 'active',
      render: (row) => {
        const status = getLinkStatus(row);
        return <StatusBadge status={status} />;
      },
    },
    {
      header: 'Created',
      accessor: 'createdAt',
      sortable: true,
      render: (row) => (
        <span className="text-[var(--color-foreground-muted)] text-xs">
          {formatRelativeDate(row.createdAt)}
        </span>
      ),
    },
    {
      header: 'Actions',
      accessor: 'id',
      render: (row) => (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => navigate(`/links/${row.id}/analytics`)}
            className="p-1.5 rounded-lg text-[var(--color-foreground-muted)] hover:text-cyan-400 hover:bg-[var(--color-surface-raised)] transition-colors"
            aria-label={`View analytics for ${row.slug}`}
          >
            <BarChart3 size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => handleToggle(row)}
            disabled={togglingId === row.id}
            className="p-1.5 rounded-lg text-[var(--color-foreground-muted)] hover:text-amber-400 hover:bg-[var(--color-surface-raised)] transition-colors disabled:opacity-50"
            aria-label={row.active ? `Disable ${row.slug}` : `Enable ${row.slug}`}
          >
            {row.active ? (
              <ToggleRight size={16} aria-hidden="true" />
            ) : (
              <ToggleLeft size={16} aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => handleDelete(row)}
            disabled={deletingId === row.id}
            className="p-1.5 rounded-lg text-[var(--color-foreground-muted)] hover:text-red-400 hover:bg-[var(--color-surface-raised)] transition-colors disabled:opacity-50"
            aria-label={`Delete ${row.slug}`}
          >
            <Trash2 size={16} aria-hidden="true" />
          </button>
        </div>
      ),
    },
  ];

  // ── Determine empty state ───────────────────────────────────────────────

  const emptyState =
    !isLoading && links.length === 0
      ? ('no-data' as const)
      : undefined;

  return (
    <DataTable<Link>
      columns={columns}
      data={links}
      isLoading={isLoading}
      emptyState={emptyState}
      onRetry={onRefresh}
      keyAccessor="id"
      pagination={{
        page,
        pageSize,
        total,
        onPageChange,
      }}
    />
  );
};
