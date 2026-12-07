import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  CheckSquare,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Plus,
  Settings,
  Sun,
  Columns3,
  X,
} from 'lucide-react';
import { useI18n } from '../hooks/useI18n';
import { useTaskFlowStore } from '../store/useTaskFlowStore';
import { BrandMark } from '../components/common/BrandMark';
import { TaskModal } from '../components/tasks/TaskModal';

export function DashboardLayout() {
  const { t } = useI18n();
  const location = useLocation();
  const navigate = useNavigate();

  const theme = useTaskFlowStore((s) => s.theme);
  const setTheme = useTaskFlowStore((s) => s.setTheme);
  const profile = useTaskFlowStore((s) => s.profile);
  const signOut = useTaskFlowStore((s) => s.signOut);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quickTaskOpen, setQuickTaskOpen] = useState(false);

  const navItems = [
    { to: '/dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
    { to: '/tasks', label: t.nav.tasks, icon: CheckSquare },
    { to: '/kanban', label: t.nav.kanban, icon: Columns3 },
    { to: '/projects', label: t.nav.projects, icon: FolderKanban },
    { to: '/analytics', label: t.nav.analytics, icon: BarChart3 },
    { to: '/settings', label: t.nav.settings, icon: Settings },
  ];

  const currentNav = navItems.find((item) => location.pathname.startsWith(item.to));
  const displayName = profile?.full_name || 'Alex Morgan';
  const displayEmail = profile?.email || 'alex.morgan@taskflow.app';
  const initials = displayName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSignOut = () => {
    signOut();
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-[#101016] border-r border-slate-200 dark:border-white/[0.08]">
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08]">
        <NavLink
          to="/dashboard"
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0"
        >
          <BrandMark className="w-7 h-7" />
          <span className="font-display text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
            {t.brand}
          </span>
        </NavLink>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
          aria-label="Close navigation"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Main navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#8B5CF6]/12 text-[#7C3AED] dark:text-[#A78BFA]'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-white/[0.04]'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-200 dark:border-white/[0.08] space-y-2">
        <div className="flex items-center gap-3 px-2.5 py-2 rounded-lg">
          <div className="w-8 h-8 rounded-lg bg-[#8B5CF6]/15 text-[#8B5CF6] flex items-center justify-center text-xs font-semibold shrink-0">
            {initials || 'TF'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
              {displayName}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{displayEmail}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-100/80 dark:hover:bg-white/[0.04] transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>{t.nav.logout}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F8F9FB] dark:bg-[#0B0B0F] text-slate-900 dark:text-slate-100">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">{sidebarContent}</aside>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] h-full z-10">{sidebarContent}</aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 sticky top-0 z-30 bg-[#F8F9FB]/85 dark:bg-[#0B0B0F]/85 backdrop-blur-md border-b border-slate-200 dark:border-white/[0.08] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-white/[0.06]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 truncate">
              <span className="hidden sm:inline">{t.brand}</span>
              <span className="hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
                {currentNav?.label || t.nav.dashboard}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label="Toggle theme"
              className="p-2 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121218] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setQuickTaskOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>{t.dashboard.newTask}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1400px] w-full mx-auto">
          <Outlet />
        </main>
      </div>

      <TaskModal open={quickTaskOpen} onClose={() => setQuickTaskOpen(false)} />
    </div>
  );
}
