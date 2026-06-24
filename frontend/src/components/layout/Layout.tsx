import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import clsx from 'clsx';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

// ── Layout ──────────────────────────────────────────────────────────────────

interface LayoutProps {
  /** When true the sidebar is rendered (dashboard pages). */
  showSidebar?: boolean;
  children?: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ showSidebar = false, children }) => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleMenuToggle = () => setIsMobileOpen((prev) => !prev);
  const handleMobileClose = () => setIsMobileOpen(false);
  const handleCollapseToggle = () => setIsCollapsed((prev) => !prev);

  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      <Header
        onMenuToggle={handleMenuToggle}
        isSidebarOpen={isMobileOpen}
        showSidebar={showSidebar}
      />

      {showSidebar && (
        <Sidebar
          isOpen={isMobileOpen}
          isCollapsed={isCollapsed}
          onClose={handleMobileClose}
          onToggleCollapse={handleCollapseToggle}
        />
      )}

      <main
        className={clsx(
          'transition-all duration-200 ease-out motion-reduce:transition-none',
          showSidebar && !isCollapsed && 'lg:ml-64',
          showSidebar && isCollapsed && 'lg:ml-16',
        )}
      >
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          {children ?? <Outlet />}
        </div>
      </main>
    </div>
  );
};