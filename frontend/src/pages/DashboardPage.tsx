import React, { useState, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plus, RefreshCw, AlertCircle } from 'lucide-react';
import { getLinks } from '../api/client';
import { StatsCards } from '../components/dashboard/StatsCards';
import { LinksTable } from '../components/dashboard/LinksTable';
import { CreateLinkModal } from '../components/dashboard/CreateLinkModal';
import { SearchBar } from '../components/ui/SearchBar';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { Card } from '../components/ui/Card';

// ── Component ──────────────────────────────────────────────────────────────

const DashboardPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [tag, setTag] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['links', page, pageSize, tag],
    queryFn: () => getLinks(page, pageSize, tag || undefined),
  });

  const links = data?.links ?? [];
  const total = data?.total ?? 0;

  const handleTagChange = useCallback((value: string) => {
    setTag(value);
    setPage(1);
  }, []);

  const handlePageChange = useCallback((newPage: number) => {
    setPage(newPage);
  }, []);

  const handleCreateSuccess = useCallback(() => {
    setPage(1);
  }, []);

  // ── Loading skeleton ──────────────────────────────────────────────────

  if (isLoading && !data) {
    return (
      <div className="space-y-6">
        {/* Stats skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="p-5">
              <div className="space-y-3">
                <Skeleton variant="text" className="h-4 w-24" />
                <Skeleton variant="text" className="h-8 w-16" />
                <Skeleton variant="text" className="h-3 w-20" />
              </div>
            </Card>
          ))}
        </div>
        {/* Toolbar skeleton */}
        <div className="flex items-center justify-between gap-4">
          <Skeleton variant="rectangular" className="h-10 w-64" />
          <Skeleton variant="rectangular" className="h-10 w-32" />
        </div>
        {/* Table skeleton */}
        <Card className="p-0 overflow-hidden">
          <div className="space-y-0">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="flex items-center gap-4 px-4 py-3 border-b border-[var(--color-border)]"
              >
                <Skeleton variant="text" className="h-4 w-24" />
                <Skeleton variant="text" className="h-4 w-48" />
                <Skeleton variant="text" className="h-4 w-12" />
                <Skeleton variant="text" className="h-4 w-16" />
                <Skeleton variant="text" className="h-4 w-16" />
              </div>
            ))}
          </div>
        </Card>
      </div>
    );
  }

  // ── Error state ───────────────────────────────────────────────────────

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="mb-4 text-red-400">
          <AlertCircle size={48} aria-hidden="true" />
        </div>
        <h2 className="text-lg font-semibold text-[var(--color-foreground)]">
          Failed to load dashboard
        </h2>
        <p className="mt-1.5 text-sm text-[var(--color-foreground-muted)] max-w-sm">
          {error instanceof Error ? error.message : 'An unexpected error occurred.'}
        </p>
        <Button
          variant="secondary"
          size="sm"
          className="mt-5"
          onClick={() => refetch()}
        >
          <RefreshCw size={14} aria-hidden="true" />
          Retry
        </Button>
      </div>
    );
  }

  // ── Main dashboard ────────────────────────────────────────────────────

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-foreground)]">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-[var(--color-foreground-muted)]">
            Manage and monitor your shortened links.
          </p>
        </div>
        <Button variant="primary" onClick={() => setIsCreateOpen(true)}>
          <Plus size={18} aria-hidden="true" />
          Create Link
        </Button>
      </div>

      {/* KPI stat cards */}
      <StatsCards links={links} total={total} />

      {/* Toolbar: search + refresh */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <SearchBar
          value={tag}
          onChange={handleTagChange}
          placeholder="Filter by tag…"
          className="w-full sm:w-72"
        />
        <Button
          variant="ghost"
          size="sm"
          onClick={() => refetch()}
          className="shrink-0"
        >
          <RefreshCw size={14} aria-hidden="true" />
          Refresh
        </Button>
      </div>

      {/* Links table */}
      <LinksTable
        links={links}
        isLoading={isLoading}
        onPageChange={handlePageChange}
        page={page}
        pageSize={pageSize}
        total={total}
        onRefresh={() => refetch()}
      />

      {/* Create link modal */}
      <CreateLinkModal
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        onSuccess={handleCreateSuccess}
      />
    </div>
  );
};

export default DashboardPage;
