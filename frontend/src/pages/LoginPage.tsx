import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { FormField } from '../components/ui/FormField';
import { Button } from '../components/ui/Button';
import { Alert } from '../components/ui/Alert';
import { LogIn } from 'lucide-react';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, isLoading, error, isAuthenticated, clearError } =
    useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Clear store error when the component mounts
  useEffect(() => {
    clearError();
  }, [clearError]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    await login({ email, password });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-background)] px-4 py-12">
      <div className="w-full max-w-md">
        {/* ── Logo / Brand ─────────────────────────────────────────────── */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold tracking-tight">
            <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              Hop
            </span>
          </h1>
          <p className="mt-2 text-sm text-[var(--color-foreground-muted)]">
            Shorten, share, and track your links
          </p>
        </div>

        {/* ── Card ─────────────────────────────────────────────────────── */}
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 shadow-lg shadow-black/20">
          <h2 className="text-xl font-bold text-[var(--color-foreground)] mb-1">
            Welcome back
          </h2>
          <p className="text-sm text-[var(--color-foreground-muted)] mb-6">
            Sign in to your account
          </p>

          {/* ── Error alert ──────────────────────────────────────────── */}
          {error && (
            <div className="mb-5">
              <Alert variant="error" onClose={clearError}>
                {error}
              </Alert>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <FormField
              label="Email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              disabled={isLoading}
            />

            <FormField
              label="Password"
              name="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              disabled={isLoading}
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isLoading}
              disabled={isLoading || !email || !password}
              className="w-full mt-1"
            >
              <LogIn size={18} aria-hidden={true} />
              Sign In
            </Button>
          </form>

          {/* ── Self-registration note ───────────────────────────────── */}
          <p className="mt-5 text-xs text-center text-[var(--color-foreground-muted)]">
            Create an account to get started
          </p>

          {/* ── Register link ────────────────────────────────────────── */}
          <p className="mt-4 text-sm text-center text-[var(--color-foreground-muted)]">
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              className="font-medium text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
