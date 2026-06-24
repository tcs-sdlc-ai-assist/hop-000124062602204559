import React from 'react';
import clsx from 'clsx';

export interface FormFieldProps {
  label: string;
  name: string;
  type?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  name,
  type = 'text',
  value,
  onChange,
  error,
  required = false,
  placeholder,
  disabled = false,
  className,
}) => {
  const inputId = `field-${name}`;
  const errorId = `${inputId}-error`;

  return (
    <div className={clsx('flex flex-col gap-1.5', className)}>
      <label
        htmlFor={inputId}
        className="text-sm font-medium text-[var(--color-foreground)]"
      >
        {label}
        {required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      <input
        id={inputId}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        aria-required={required}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
        className={clsx(
          'rounded-xl bg-[var(--color-surface)] border px-3.5 py-2.5 text-sm',
          'text-[var(--color-foreground)] placeholder:text-[var(--color-foreground-muted)]/60',
          'transition-all duration-200 ease-out',
          'focus:outline-none focus:border-[var(--color-ring)] focus:ring-2 focus:ring-cyan-500/25',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          error
            ? 'border-red-500 focus:border-red-500 focus:ring-red-500/25'
            : 'border-[var(--color-border)]',
        )}
      />
      {error && (
        <p
          id={errorId}
          role="alert"
          className="text-xs text-red-400 mt-0.5"
        >
          {error}
        </p>
      )}
    </div>
  );
};
