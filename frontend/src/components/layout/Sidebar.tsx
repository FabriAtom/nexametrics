import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  LayoutDashboard,
  TrendingUp,
  FileText,
  Users,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tooltip } from '@/components/ui';
import { useUiStore } from '@/store/uiStore';
import { useAuth } from '@/hooks/useAuth';
import { authApi } from '@/features/auth/authApi';
import toast from 'react-hot-toast';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  adminOnly?: boolean;
}

const navItems: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: <LayoutDashboard size={18} /> },
  { label: 'Analytics', href: '/analytics', icon: <TrendingUp size={18} /> },
  { label: 'Reports', href: '/reports', icon: <FileText size={18} /> },
  { label: 'Utenti', href: '/users', icon: <Users size={18} />, adminOnly: true },
  { label: 'Impostazioni', href: '/settings', icon: <Settings size={18} /> },
];

export function Sidebar() {
  const { sidebarCollapsed, toggleSidebar, setSidebarMobileOpen } =
    useUiStore();
  const { isAdmin, logout } = useAuth();

  async function handleLogout() {
    try {
      await authApi.logout();
    } finally {
      logout();
    }
    toast.success('Disconnesso con successo');
  }

  const visibleItems = navItems.filter(
    (item) => !item.adminOnly || isAdmin,
  );

  return (
    <aside
      className={cn(
        'flex flex-col h-full bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800',
        'transition-all duration-250',
        sidebarCollapsed ? 'w-16' : 'w-60',
      )}
    >
      {/* Logo */}
      <div
        className={cn(
          'flex items-center h-16 border-b border-gray-200 dark:border-gray-800 shrink-0',
          sidebarCollapsed ? 'justify-center px-0' : 'gap-2.5 px-4',
        )}
      >
        <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center shrink-0">
          <BarChart3 size={16} className="text-white" />
        </div>
        {!sidebarCollapsed && (
          <span className="font-semibold text-gray-900 dark:text-gray-100 text-sm">
            NexaMetrics
          </span>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
        {visibleItems.map((item) => {
          const link = (
            <NavLink
              key={item.href}
              to={item.href}
              onClick={() => setSidebarMobileOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center rounded-lg text-sm font-medium transition-colors',
                  'focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-inset',
                  sidebarCollapsed
                    ? 'justify-center w-10 h-10 mx-auto'
                    : 'gap-3 px-3 py-2',
                  isActive
                    ? 'bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-400'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100',
                )
              }
            >
              <span className="shrink-0">{item.icon}</span>
              {!sidebarCollapsed && item.label}
            </NavLink>
          );

          return sidebarCollapsed ? (
            <Tooltip key={item.href} content={item.label} position="right">
              {link}
            </Tooltip>
          ) : (
            link
          );
        })}
      </nav>

      {/* Bottom actions */}
      <div className="p-2 border-t border-gray-200 dark:border-gray-800 space-y-0.5">
        {sidebarCollapsed ? (
          <Tooltip content="Disconnetti" position="right">
            <button
              onClick={handleLogout}
              className="flex items-center justify-center w-10 h-10 mx-auto rounded-lg text-gray-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 transition-colors"
            >
              <LogOut size={18} />
            </button>
          </Tooltip>
        ) : (
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-600 dark:text-gray-400 dark:hover:bg-red-900/20 dark:hover:text-red-400 transition-colors"
          >
            <LogOut size={18} />
            Disconnetti
          </button>
        )}

        <button
          onClick={toggleSidebar}
          className="flex items-center justify-center w-full h-8 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          aria-label={sidebarCollapsed ? 'Espandi sidebar' : 'Comprimi sidebar'}
        >
          {sidebarCollapsed ? (
            <ChevronRight size={16} />
          ) : (
            <ChevronLeft size={16} />
          )}
        </button>
      </div>
    </aside>
  );
}
