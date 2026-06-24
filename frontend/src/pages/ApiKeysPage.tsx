import React, { useState, useCallback, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getApiKeys, deleteApiKey } from '../api/client';
import { DataTable } from '../components/ui/DataTable';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useToast } from '../components/ui/Toast';
import { CreateKeyModal } from '../components/apikeys/CreateKeyModal';
import { KeyRevealDialog } from '../components/apikeys/KeyRevealDialog';
import { Plus, Trash2, Key, AlertCircle, RefreshCw } from 'lucide-react';
import type { Column } from '../components/ui/DataTable';
import type { ApiKey, ApiKeyWithSecret } from '../types';

// ── Helpers ────────────────────────────────────────────────────────────────

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

// ── Row type for DataTable ─────────────────────────────────────────────────

type ApiKeyRow = ApiKey & Record<string, unknown>;

// ── Component ──────────────────────────────────────────────────────────────

const ApiKeysPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const [createOpen, setCreateOpen] = useState(false);
  const [revealOpen, setRevealOpen] = useState(false);
  const [revealKey, setRevealKey] = useState<ApiKeyWithSecret | null>(null);

  // ── Fetch keys ──────────────────────────────────────────────────────────
  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['apiKeys'],
    queryFn: getApiKeys,
  });

  // ── Delete mutation ─────────────────────────────────────────────────────
  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteApiKey(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['apiKeys'] });
      addToast({ variant: 'success', title: 'API key deleted' });
    },
    onError: (err: Error) => {
      addToast({
        variant: 'error',
        title: 'Failed to delete API key',
        description: err.message,
      });
    },
  });

  // ── Handlers ────────────────────────────────────────────────────────────
  const handleCreateSuccess = useCallback(
    (key: ApiKeyWithSecret) => {
      queryClient.invalidateQueries({ queryKey: ['apiKeys'] });
      setRevealKey(key);
      setRevealOpen(true);
    },
    [queryClient],
  );

  const handleDelete = useCallback(
    (id: string) => {
      deleteMutation.mutate(id);
    },
    [deleteMutation],
  );

  const handleRevealClose = useCallback((open: boolean) => {
    setRevealOpen(open);
    if (!open) {
      setRevealKey(null);
    }
  }, []);

  // ── Table columns ───────────────────────────────────────────────────────
  const columns: Column<ApiKeyRow>[] = useMemo(
    () => [
      {
        header: 'Label',
        accessor: 'label',
        sortable: true,
      },
      {
        header: 'Created',
        accessor: 'createdAt',
        sortable: true,
        render: (row: ApiKeyRow) => (
          <span className="text-[var(--color-foreground-muted)]">
            {formatDate(row.createdAt)}
          </span>
        ),
      },
      {
        header: 'Actions',
        accessor: 'actions',
        render: (row: ApiKeyRow) => (
          <Button
            variant="danger"
            size="sm"
            onClick={() => handleDelete(row.id)}
            disabled={deleteMutation.isPending}
          >
            <Trash2 size={14} aria-hidden="true" />
            Delete
          </Button>
        ),
      },
    ],
    [handleDelete, deleteMutation.isPending],
  );

  // ── Data ────────────────────────────────────────────────────────────────
  const rows: ApiKeyRow[] = useMemo(
    () => (data?.keys ?? []) as ApiKeyRow[],
    [data],
  );

  // ── Error state ─────────────────────────────────────────────────────────
  if (isError && !isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[var(--color-foreground)]">
              API Keys
            </h1>
            <p className="mt-1 text-sm text-[var(--color-foreground-muted)]">
              Manage your API keys for programmatic access.
            </p>
          </div>
        </div>
        <Card className="p-8">
          <div className="flex flex-col items-center justify-center text-center py-8">
            <AlertCircle
              size={40}
              aria-hidden="true"
              className="mb-4 text-red-400"
            />
            <h3 className="text-lg font-semibold text-[var(--color-foreground)]">
              Failed to load API keys
            </h3>
            <p className="mt-1.5 text-sm text-[var(--color-foreground-muted)] max-w-sm">
              Something went wrong. Please try again.
            </p>
            <div className="mt-5">
              <Button variant="secondary" size="sm" onClick={() => refetch()}>
                <RefreshCw size={14} aria-hidden="true" />
                Retry
              </Button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  // ── Render ──────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-foreground)]">
            API Keys
          </h1>
          <p className="mt-1 text-sm text-[var(--color-foreground-muted)]">
            Manage your API keys for programmatic access.
          </p>
        </div>
        <Button variant="primary" onClick={() => setCreateOpen(true)}>
          <Plus size={16} aria-hidden="true" />
          Create API Key
        </Button>
      </div>

      {/* Table */}
      <Card className="p-0 overflow-hidden">
        {isLoading ? (
          <DataTable<ApiKeyRow>
            columns={columns}
            data={[]}
            isLoading
            keyAccessor="id"
          />
        ) : rows.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-16 px-6">
            <div className="mb-4 rounded-2xl bg-[var(--color-surface-raised)] p-4">
              <Key
                size={32}
                aria-hidden="true"
                className="text-[var(--color-foreground-muted)]"
              />
            </div>
            <h3 className="text-lg font-semibold text-[var(--color-foreground)]">
              No API keys yet
            </h3>
            <p className="mt-1.5 text-sm text-[var(--color-foreground-muted)] max-w-sm">
              Create your first API key to start using the Hop API
              programmatically.
            </p>
            <div className="mt-5">
              <Button variant="primary" onClick={() => setCreateOpen(true)}>
                <Plus size={16} aria-hidden="true" />
                Create API Key
              </Button>
            </div>
          </div>
        ) : (
          <DataTable<ApiKeyRow>
            columns={columns}
            data={rows}
            keyAccessor="id"
          />
        )}
      </Card>

      {/* Create Key Modal */}
      <CreateKeyModal
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSuccess={handleCreateSuccess}
      />

      {/* Key Reveal Dialog */}
      <KeyRevealDialog
        open={revealOpen}
        onOpenChange={handleRevealClose}
        apiKey={revealKey}
      />
    </div>
  );
};

export default ApiKeysPage;
