import React, { useState, useCallback } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Modal } from '../ui/Modal';
import { FormField } from '../ui/FormField';
import { Button } from '../ui/Button';
import { useToast } from '../ui/Toast';
import { createApiKey } from '../../api/client';
import type { ApiKeyWithSecret } from '../../types';

// ── Types ──────────────────────────────────────────────────────────────────

interface CreateKeyModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: (key: ApiKeyWithSecret) => void;
}

interface FormErrors {
  label?: string;
}

// ── Component ──────────────────────────────────────────────────────────────

export const CreateKeyModal: React.FC<CreateKeyModalProps> = ({
  open,
  onOpenChange,
  onSuccess,
}) => {
  const { addToast } = useToast();
  const [label, setLabel] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});

  const mutation = useMutation({
    mutationFn: (data: { label: string }) => createApiKey(data),
    onSuccess: (response: ApiKeyWithSecret) => {
      addToast({ variant: 'success', title: 'API key created successfully!' });
      setLabel('');
      setErrors({});
      onSuccess(response);
      onOpenChange(false);
    },
    onError: (err: Error) => {
      addToast({
        variant: 'error',
        title: 'Failed to create API key',
        description: err.message,
      });
    },
  });

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setLabel(e.target.value);
      if (errors.label) {
        setErrors({});
      }
    },
    [errors.label],
  );

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();

      const trimmed = label.trim();
      if (!trimmed) {
        setErrors({ label: 'Label is required' });
        return;
      }
      if (trimmed.length > 64) {
        setErrors({ label: 'Label must be 64 characters or fewer' });
        return;
      }

      mutation.mutate({ label: trimmed });
    },
    [label, mutation],
  );

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) {
        setLabel('');
        setErrors({});
      }
      onOpenChange(nextOpen);
    },
    [onOpenChange],
  );

  return (
    <Modal
      open={open}
      onOpenChange={handleOpenChange}
      title="Create API Key"
      description="Give your key a descriptive label so you can identify it later."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormField
          label="Label"
          name="apiKeyLabel"
          value={label}
          onChange={handleChange}
          placeholder="e.g. Production Server"
          required
          error={errors.label}
        />
        <p className="text-xs text-[var(--color-foreground-muted)] -mt-2">
          Max 64 characters. Choose something descriptive.
        </p>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button
            variant="ghost"
            type="button"
            onClick={() => handleOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            type="submit"
            isLoading={mutation.isPending}
            disabled={mutation.isPending}
          >
            Create Key
          </Button>
        </div>
      </form>
    </Modal>
  );
};
