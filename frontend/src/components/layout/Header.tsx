import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { Sun, Moon, Menu, X, LogOut, LayoutDashboard, KeyRound, ChevronDown } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { useThemeStore } from '../../stores/themeStore';
import { Button } from '../ui/Button';
import { Avatar } from '../ui/Avatar';

// ── User dropdown menu ──────────────────────────────────────────────────────

interface UserMenuProps {
  name: string;
  onClose: () => void;
}

const UserMenu: React.FC<UserMenuProps> = ({ name, onClose }) => {
  const logout = useAuthStore((s) => s.logout);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  return (
    <div
      ref={menuRef}
      role="menu"
      className={clsx(
        'absolute right-0 top-full mt-2 w-52 rounded-xl py-1.5',
        'bg-[var(--color-surface-raised)] border border-[var(--color-border)]',
        'shadow-lg shadow-black/20 z-50',
        'motion-reduce:transition-none',
      )}
    >
      <p className="px-3 py-2 text-xs text-[var(--color-foreground-muted)] truncate border-b border-[var(--color-border)]">
        Signed in as <span className="font-medium text-[var(--color-foreground)]">{name}</span>
      </p>
      <Link
        to="/dashboard"
        role="menuitem"
        onClick={onClose}
        className={clsx(
          'flex items-center gap-2.5 px-3 py-2 text-sm text-[var(--color-foreground)]',
          'hover:bg-[var(--color-surface)] transition-colors duration-150',
        )}
      >
        <LayoutDashboard size={16} aria-hidden="true" />
        Dashboard
      </Link>
      <Link
        to="/api-keys"
        role="menuitem"
        onClick={onClose}
        className={clsx(
          'flex items-center gap-2.5 px-3 py-2 text-sm text-[var(--color-foreground)]',
          'hover:bg-[var(--color-surface)] transition-colors duration-150',
        )}
      >
        <KeyRound size={16} aria-hidden="true" />
        API Keys
      </Link>
      <div className="border-t border-[var(--color-border)] mt-1 pt-1">
        <button
          role="menuitem"
          onClick={() => {
            onClose();
            logout();
          }}
          className={clsx(
            'flex items-center gap-2.5 w-full px-3 py-2 text-sm text-red-400',
            'hover:bg-[var(--color-surface)] transition-colors duration-150',
          )}
        >
          <LogOut size={16} aria-hidden="true" />
          Logout
        </button>
      </div>
    </div>
  );
};

// ── Header ──────────────────────────────────────────────────────────────────

interface HeaderProps {
  onMenuToggle?: () => void;
  isSidebarOpen?: boolean;
  showSidebar?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onMenuToggle,
  isSidebarOpen = false,
  showSidebar = false,
}) => {
  const { theme, toggle: toggleTheme } = useThemeStore();
  const { isAuthenticated, user } = useAuthStore();
  const navigate = useNavigate();
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  return (
    <header
      className={clsx(
        'sticky top-0 z-40 w-full',
        'backdrop-blur-xl bg-[var(--color-surface)]/70 border-b border-[var(--color-border)]',
        'motion-reduce:transition-none',
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* ── Left: Logo + hamburger ─────────────────────────────────── */}
        <div className="flex items-center gap-3">
          {showSidebar && (
            <button
              type="button"
              onClick={onMenuToggle}
              aria-label={isSidebarOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isSidebarOpen}
              className={clsx(
                'lg:hidden inline-flex items-center justify-center rounded-lg p-2',
                'text-[var(--color-foreground-muted)] hover:text-[var(--color-foreground)]',
                'hover:bg-[var(--color-surface-raised)] transition-colors duration-150',
              )}
            >
              {isSidebarOpen ? (
                <X size={20} aria-hidden="true" />
              ) : (
                <Menu size={20} aria-hidden="true" />
              )}
            </button>
          )}

          <Link
            to="/"
            className="flex items-center gap-2 text-xl font-bold font-display"
            aria-label="Hop — Home"
          >
            <span className="gradient-text">Hop</span>
          </Link>
        </div>

        {/* ── Center / Right: Nav + actions ──────────────────────────── */}
        <div className="flex items-center gap-2">
          {/* Public nav links — hidden on mobile, visible on md+ */}
          {!isAuthenticated && (
            <nav className="hidden md:flex items-center gap-1 mr-2" aria-label="Main navigation">
              <a
                href="/#features"
                className={clsx(
                  'px-3 py-1.5 text-sm rounded-lg font-medium',
                  'text-[var(--color-foreground-muted)] hover:text-[var(--color-foreground)]',
                  'hover:bg-[var(--color-surface-raised)] transition-colors duration-150',
                )}
              >
                Features
              </a>
              <a
                href="/#pricing"
                className={clsx(
                  'px-3 py-1.5 text-sm rounded-lg font-medium',
                  'text-[var(--color-foreground-muted)] hover:text-[var(--color-foreground)]',
                  'hover:bg-[var(--color-surface-raised)] transition-colors duration-150',
                )}
              >
                Pricing
              </a>
            </nav>
          )}

          {/* Theme toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className={clsx(
              'inline-flex items-center justify-center rounded-lg p-2',
              'text-[var(--color-foreground-muted)] hover:text-[var(--color-foreground)]',
              'hover:bg-[var(--color-surface-raised)] transition-colors duration-150',
            )}
          >
            {theme === 'dark' ? (
              <Sun size={20} aria-hidden="true" />
            ) : (
              <Moon size={20} aria-hidden="true" />
            )}
          </button>

          {/* Auth actions */}
          {isAuthenticated && user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                aria-haspopup="true"
                aria-expanded={userMenuOpen}
                className={clsx(
                  'flex items-center gap-2 rounded-xl px-2 py-1.5',
                  'hover:bg-[var(--color-surface-raised)] transition-colors duration-150',
                )}
              >
                <Avatar name={user.name} size="sm" />
                <span className="hidden sm:block text-sm font-medium text-[var(--color-foreground)] max-w-[120px] truncate">
                  {user.name}
                </span>
                <ChevronDown
                  size={16}
                  aria-hidden="true"
                  className={clsx(
                    'text-[var(--color-foreground-muted)] transition-transform duration-150',
                    userMenuOpen && 'rotate-180',
                  )}
                />
              </button>

              {userMenuOpen && (
                <UserMenu name={user.name} onClose={() => setUserMenuOpen(false)} />
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/login')}
              >
                Login
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate('/register')}
                className="hidden sm:inline-flex"
              >
                Register
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};