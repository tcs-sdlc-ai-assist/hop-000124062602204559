import React from 'react';
import { Button } from '../ui/Button';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error('[ErrorBoundary] Caught error:', error, errorInfo);
  }

  private handleRetry = (): void => {
    this.setState({ hasError: false });
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center gap-4 py-8 px-4 text-center">
          <div className="rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] p-6 max-w-sm w-full">
            <p className="text-[var(--color-foreground)] font-medium mb-2">
              Something went wrong
            </p>
            <p className="text-sm text-[var(--color-foreground-muted)] mb-4">
              An unexpected error occurred. Please try again.
            </p>
            <Button variant="secondary" size="sm" onClick={this.handleRetry}>
              Try Again
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
