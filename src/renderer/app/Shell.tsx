import { useState, type ReactNode } from 'react';
import {
  BarChart3,
  Calendar,
  Clapperboard,
  FileText,
  Film,
  FolderOpen,
  LayoutDashboard,
  LayoutTemplate,
  Lightbulb,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Share2,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { NavLink, Outlet } from 'react-router';
import { IconButton } from '../design-system';
import { ErrorBoundary } from './ErrorBoundary';

const RAIL_STORAGE_KEY = 'brs.rail.collapsed';

interface NavItem {
  to: string;
  label: string;
  icon: ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
  { to: '/brand', label: 'Brand', icon: <Palette className="h-4 w-4" /> },
  { to: '/strategy', label: 'Strategy', icon: <Lightbulb className="h-4 w-4" /> },
  { to: '/scripts', label: 'Scripts', icon: <FileText className="h-4 w-4" /> },
  { to: '/creative', label: 'Creative', icon: <Sparkles className="h-4 w-4" /> },
  { to: '/assets', label: 'Assets', icon: <FolderOpen className="h-4 w-4" /> },
  { to: '/editor', label: 'Editor', icon: <Film className="h-4 w-4" /> },
  { to: '/templates', label: 'Templates', icon: <LayoutTemplate className="h-4 w-4" /> },
  { to: '/renders', label: 'Renders', icon: <Clapperboard className="h-4 w-4" /> },
  { to: '/instagram', label: 'Instagram', icon: <Share2 className="h-4 w-4" /> },
  { to: '/calendar', label: 'Calendar', icon: <Calendar className="h-4 w-4" /> },
  { to: '/analytics', label: 'Analytics', icon: <BarChart3 className="h-4 w-4" /> },
  { to: '/growth', label: 'Growth', icon: <TrendingUp className="h-4 w-4" /> },
  { to: '/settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
];

export function Shell() {
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(RAIL_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  function toggleCollapsed() {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(RAIL_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[var(--color-bg)] text-[var(--color-text)]">
      <aside
        aria-label="Primary navigation"
        className={`flex shrink-0 flex-col border-r border-[var(--color-border)] bg-[var(--color-surface)] transition-all ${
          collapsed ? 'w-14' : 'w-52'
        }`}
      >
        <div className="flex h-12 items-center justify-between border-b border-[var(--color-border)] px-3">
          {!collapsed && (
            <span className="truncate text-sm font-semibold text-[var(--color-primary)]">
              Biratech Studio
            </span>
          )}
          <IconButton
            label={collapsed ? 'Expand navigation' : 'Collapse navigation'}
            size="sm"
            onClick={toggleCollapsed}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </IconButton>
        </div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto p-2">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              title={collapsed ? item.label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-[var(--radius-md)] px-2.5 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[var(--color-primary)] text-[var(--color-primary-foreground)]'
                    : 'text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)]'
                }`
              }
            >
              <span className="shrink-0">{item.icon}</span>
              {!collapsed && <span className="truncate">{item.label}</span>}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-12 shrink-0 items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4">
          <span className="text-sm font-medium text-[var(--color-text)]">
            Biratech Reel Studio
          </span>
          <div className="flex items-center gap-4">
            <NavLink
              to="/projects"
              className="text-xs font-medium text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:underline"
            >
              Projects
            </NavLink>
            <NavLink
              to="/diagnostics"
              className="text-xs font-medium text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:underline"
            >
              Diagnostics
            </NavLink>
            {import.meta.env.DEV && (
              <NavLink
                to="/design-system"
                className="text-xs font-medium text-[var(--color-accent)] hover:underline"
              >
                Design System
              </NavLink>
            )}
          </div>
        </header>
        <main className="min-h-0 flex-1 overflow-auto">
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}
