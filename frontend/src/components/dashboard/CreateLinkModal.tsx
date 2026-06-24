import React, { useState, useCallback } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Modal } from '../ui/Modal';
import { FormField } from '../ui/FormField';
import { Button } from '../ui/Button';
import { useToast } from '../ui/Toast';
import { createLink } from '../../api/client';
import type { CreateLinkRequest } from '../../types';

// ── Types ──────────────────────────────────────────────────────────────────

interface CreateLinkModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

interface FormState {
  longUrl: string;
  customAlias: string;
  tags: string;
  expiresAt: string;
}

interface FormErrors {
  longUrl?: string;
  customAlias?: string;
}

const INITIAL_FORM: FormState = {
  longUrl: '',
  customAlias: '',
  tags: '',
  expiresAt: '',
};

// ── Validation ─────────────────────────────────────────────────────────────

const URL_PATTERN = /^https?:\/\/.+/i;
const ALIAS_PATTERN = /^[a-zA-Z0-9_-]*$/;

function validate(form: FormState): FormErrors {
  const errors: FormErrors = {};

  if (!form.longUrl.trim()) {
    errors.longUrl = 'URL is required';
  } else if (!URL_PATTERN.test(form.longUrl.trim())) {
    errors.longUrl = 'Must be a valid URL starting with http:// or https://';
  }

  if (form.customAlias && !ALIAS_PATTERN.test(form.customAlias)) {
    errors.customAlias = 'Only letters, numbers, hyphens, and underscores';
  }

  return errors;
}

// ── Component ──────────────────────────────────────────────────────────────

export const CreateLinkModal: React.FC<CreateLinkModalProps> = ({
  open,
  onOpenChange,
  onSuccess,
}) => {
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<FormErrors>({});

  const mutation = useMutation({
    mutationFn: (data: CreateLinkRequest) => createLink(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['links'] });
      addToast({ variant: 'success', title: 'Link created successfully!' });
      setForm(INITIAL_FORM);
      setErrors({});
      onSuccess();
      onOpenChange(false);
    },
    onError: (err: Error) => {
      addToast({
        variant: 'error',
        title: 'Failed to create link',
        description: err.message,
      });
    },
  });

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      setForm((prev) => ({ ...prev, [name]: value }));
      // Clear field error on change
      if (errors[name as keyof FormErrors]) {
        setErrors((prev) => ({ ...prev, [name]: undefined }));
      }
    },
    [errors],
  );

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();

      const validationErrors = validate(form);
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        return;
      }

      const tags = form.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const payload: CreateLinkRequest = {
        longUrl: form.longUrl.trim(),
      };

      if (form.customAlias.trim()) {
        payload.customAlias = form.customAlias.trim();
      }
      if (tags.length > 0) {
        payload.tags = tags;
      }
      if (form.expiresAt) {
        payload.expiresAt = new Date(form.expiresAt).toISOString();
      }

      mutation.mutate(payload);
    },
    [form, mutation],
  );

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) {
        setForm(INITIAL_FORM);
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
      title="Create New Link"
      description="Shorten a long URL and optionally customize it."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormField
          label="Destination URL"
          name="longUrl"
          type="url"
          value={form.longUrl}
          onChange={handleChange}
          placeholder="https://example.com/very-long-url"
          required
          error={errors.longUrl}
        />

        <FormField
          label="Custom Alias"
          name="customAlias"
          value={form.customAlias}
          onChange={handleChange}
          placeholder="my-custom-slug"
          error={errors.customAlias}
        />
        <p className="text-xs text-[var(--color-foreground-muted)] -mt-2">
          Letters, numbers, hyphens, and underscores only. Leave blank for auto-generated.
        </p>

        <FormField
          label="Tags"
          name="tags"
          value={form.tags}
          onChange={handleChange}
          placeholder="marketing, social, campaign"
        />
        <p className="text-xs text-[var(--color-foreground-muted)] -mt-2">
          Comma-separated list of tags.
        </p>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="field-expiresAt"
            className="text-sm font-medium text-[var(--color-foreground)]"
          >
            Expiration Date
          </label>
          <input
            id="field-expiresAt"
            name="expiresAt"
            type="datetime-local"
            value={form.expiresAt}
            onChange={handleChange}
            className="rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] px-3.5 py-2.5 text-sm text-[var(--color-foreground)] placeholder:text-[var(--color-foreground-muted)]/60 transition-all duration-200 ease-out focus:outline-none focus:border-[var(--color-ring)] focus:ring-2 focus:ring-cyan-500/25"
          />
          <p className="text-xs text-[var(--color-foreground-muted)]">
            Optional. Link will expire after this date.
          </p>
        </div>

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
            Create Link
          </Button>
        </div>
      </form>
    </Modal>
  );
};
