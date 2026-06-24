import React, { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import clsx from 'clsx';
import { LayoutDashboard, BarChart3, Key, ChevronLeft } from 'lucide-react';

// ── Nav item definition ─────────────────────────────────────────────────────

interface NavItem {
  label: string;
  to?: string;
  icon: React.ReactNode;
  section?: boolean;
}

const navItems: NavItem[] = [
  {
    label: 'Dashboard',
    to: '/dashboard',
    icon: <LayoutDashboard size={20} aria-hidden="true" />,
  },
  {
    label: 'Analytics',
    icon: <BarChart3 size={20} aria-hidden="true" />,
    section: true,
  },
  {
    label: 'API Keys',
    to: '/api-keys',
    icon: <Key size={20} aria-hidden="true" />,
  },
];

// ── Sidebar ─────────────────────────────────────────────────────────────────

interface SidebarProps {
  isOpen: boolean;
  isCollapsed: boolean;
  onClose: () => void;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  isCollapsed,
  onClose,
  onToggleCollapse,
}) => {
  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* ── Collapse toggle (desktop only) ──────────────────────────── */}
      <div className="hidden lg:flex items-center justify-end px-3 py-3">
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={clsx(
            'inline-flex items-center justify-center rounded-lg p-1.5',
            'text-[var(--color-foreground-muted)] hover:text-[var(--color-foreground)]',
            'hover:bg-[var(--color-surface-raised)] transition-colors duration-150',
          )}
        >
          <ChevronLeft
            size={18}
            aria-hidden="true"
            className={clsx(
              'transition-transform duration-200',
              isCollapsed && 'rotate-180',
            )}
          />
        </button>
      </div>

      {/* ── Navigation ──────────────────────────────────────────────── */}
      <nav className="flex-1 px-3 py-2 space-y-1" aria-label="Sidebar navigation">
        {navItems.map((item) => {
          if (item.section) {
            return (
              <div
                key={item.label}
                className={clsx(
                  'flex items-center gap-3 px-3 py-2',
                  isCollapsed ? 'justify-center' : '',
                )}
              >
                <span className="text-[var(--color-foreground-muted)]">{item.icon}</span>
                {!isCollapsed && (
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-foreground-muted)]">
                    {item.label}
                  </span>
                )}
              </div>
            );
          }

          return (
            <NavLink
              key={item.label}
              to={item.to!}
              onClick={onClose}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium',
                  'transition-colors duration-150',
                  isCollapsed && 'justify-center',
                  isActive
                    ? 'bg-gradient-to-r from-cyan-500/15 to-blue-500/10 text-cyan-400'
                    : 'text-[var(--color-foreground-muted)] hover:text-[var(--color-foreground)] hover:bg-[var(--color-surface-raised)]',
                )
              }
              aria-current="page"
            >
              {item.icon}
              {!isCollapsed && <span>{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );

  return (
    <>
      {/* ── Mobile overlay ──────────────────────────────────────────── */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* ── Sidebar panel ───────────────────────────────────────────── */}
      <aside
        className={clsx(
          'fixed top-16 left-0 z-30 h-[calc(100vh-4rem)]',
          'bg-[var(--color-surface)] border-r border-[var(--color-border)]',
          'transition-all duration-200 ease-out motion-reduce:transition-none',
          // Desktop
          'hidden lg:block',
          isCollapsed ? 'lg:w-16' : 'lg:w-64',
        )}
      >
        {sidebarContent}
      </aside>

      {/* ── Mobile drawer ───────────────────────────────────────────── */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        className={clsx(
          'fixed top-16 left-0 z-40 h-[calc(100vh-4rem)] w-64',
          'bg-[var(--color-surface)] border-r border-[var(--color-border)]',
          'transition-transform duration-200 ease-out motion-reduce:transition-none',
          'lg:hidden',
          isOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        {sidebarContent}
      </aside>
    </>
  );
};