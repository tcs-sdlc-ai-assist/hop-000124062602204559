import React, { useState, useMemo } from 'react';
import clsx from 'clsx';
import { ChevronUp, ChevronDown, AlertCircle, RefreshCw } from 'lucide-react';
import { Skeleton } from './Skeleton';
import { EmptyState } from './EmptyState';
import { Pagination } from './Pagination';
import { Button } from './Button';

// ── Types ──────────────────────────────────────────────────────────────────

export interface Column<T> {
  header: string;
  accessor: keyof T | string;
  sortable?: boolean;
  render?: (row: T) => React.ReactNode;
}

export interface DataTablePagination {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  isLoading?: boolean;
  emptyState?: 'no-data' | 'filtered-empty' | 'error';
  onRetry?: () => void;
  pagination?: DataTablePagination;
  keyAccessor?: keyof T;
}

type SortDir = 'asc' | 'desc';

// ── Component ──────────────────────────────────────────────────────────────

export function DataTable<T extends object>({
  columns,
  data,
  isLoading = false,
  emptyState,
  onRetry,
  pagination,
  keyAccessor,
}: DataTableProps<T>) {
  const [sortCol, setSortCol] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>('asc');

  const handleSort = (accessor: string) => {
    if (sortCol === accessor) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortCol(accessor);
      setSortDir('asc');
    }
  };

  const sortedData = useMemo(() => {
    if (!sortCol) return data;
    return [...data].sort((a, b) => {
      const aVal = (a as Record<string, unknown>)[sortCol];
      const bVal = (b as Record<string, unknown>)[sortCol];
      if (aVal == null && bVal == null) return 0;
      if (aVal == null) return 1;
      if (bVal == null) return -1;
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return sortDir === 'asc'
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDir === 'asc' ? aVal - bVal : bVal - aVal;
      }
      return 0;
    });
  }, [data, sortCol, sortDir]);

  const getAriaSort = (accessor: string): 'ascending' | 'descending' | 'none' => {
    if (sortCol !== accessor) return 'none';
    return sortDir === 'asc' ? 'ascending' : 'descending';
  };

  // ── Loading skeleton ───────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="overflow-x-auto rounded-xl border border-[var(--color-border)]">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-raised)]">
              {columns.map((col) => (
                <th
                  key={String(col.accessor)}
                  scope="col"
                  className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-[var(--color-foreground-muted)]"
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 5 }).map((_, i) => (
              <tr key={i} className="border-b border-[var(--color-border)]">
                {columns.map((col) => (
                  <td key={String(col.accessor)} className="px-4 py-3">
                    <Skeleton variant="text" className="h-4 w-3/4" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // ── Empty states ───────────────────────────────────────────────────────
  if (!data.length || emptyState) {
    const state = emptyState ?? 'no-data';
    if (state === 'error') {
      return (
        <EmptyState
          icon={<AlertCircle size={40} aria-hidden="true" />}
          title="Failed to load data"
          description="Something went wrong. Please try again."
          action={
            onRetry ? (
              <Button variant="secondary" size="sm" onClick={onRetry}>
                <RefreshCw size={14} aria-hidden="true" />
                Retry
              </Button>
            ) : undefined
          }
        />
      );
    }
    if (state === 'filtered-empty') {
      return (
        <EmptyState
          title="No results found"
          description="Try adjusting your search or filters."
        />
      );
    }
    return (
      <EmptyState
        title="No data yet"
        description="There's nothing here yet. Create your first item to get started."
      />
    );
  }

  // ── Table ──────────────────────────────────────────────────────────────
  return (
    <div>
      <div className="overflow-x-auto rounded-xl border border-[var(--color-border)]">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-raised)]">
              {columns.map((col) => {
                const accessor = String(col.accessor);
                return (
                  <th
                    key={accessor}
                    scope="col"
                    aria-sort={col.sortable ? getAriaSort(accessor) : undefined}
                    className={clsx(
                      'px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-[var(--color-foreground-muted)]',
                      col.sortable && 'cursor-pointer select-none hover:text-[var(--color-foreground)]',
                    )}
                    onClick={col.sortable ? () => handleSort(accessor) : undefined}
                  >
                    <span className="inline-flex items-center gap-1">
                      {col.header}
                      {col.sortable && sortCol === accessor && (
                        sortDir === 'asc' ? (
                          <ChevronUp size={14} aria-hidden="true" />
                        ) : (
                          <ChevronDown size={14} aria-hidden="true" />
                        )
                      )}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {sortedData.map((row, idx) => (
              <tr
                key={keyAccessor ? String((row as Record<string, unknown>)[keyAccessor as string]) : idx}
                className="border-b border-[var(--color-border)] hover:bg-[var(--color-surface-raised)]/50 transition-colors"
              >
                {columns.map((col) => {
                  const accessor = String(col.accessor);
                  return (
                    <td
                      key={accessor}
                      className="px-4 py-3 text-[var(--color-foreground)] whitespace-nowrap"
                    >
                      {col.render
                        ? col.render(row)
                        : String((row as Record<string, unknown>)[accessor] ?? '')}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pagination && (
        <div className="mt-4">
          <Pagination
            page={pagination.page}
            pageSize={pagination.pageSize}
            total={pagination.total}
            onPageChange={pagination.onPageChange}
          />
        </div>
      )}
    </div>
  );
}
