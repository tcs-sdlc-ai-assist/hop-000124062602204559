import React, { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { LoadingSpinner } from '../ui/LoadingSpinner';

// ── ProtectedRoute ──────────────────────────────────────────────────────────

interface ProtectedRouteProps {
  children?: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, isLoading, token } = useAuthStore();
  const initialize = useAuthStore((s) => s.initialize);
  const location = useLocation();

  // Attempt to restore session from localStorage on mount
  useEffect(() => {
    if (!isAuthenticated && !isLoading) {
      initialize();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Show a full-screen spinner while auth state is being resolved
  if (isLoading) {
    return (
      <div
        className="flex items-center justify-center min-h-screen bg-[var(--color-background)]"
        role="status"
        aria-label="Checking authentication"
      >
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // After initialization, if still not authenticated redirect to login
  if (!isAuthenticated && !token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children ?? <Outlet />}</>;
};