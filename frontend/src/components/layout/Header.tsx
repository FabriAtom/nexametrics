import { useLocation, Link } from 'react-router-dom';
import { Menu, Bell, Sun, Moon, Monitor, Wifi, WifiOff } from 'lucide-react';
import { cn, getInitials } from '@/lib/utils';
import { Dropdown, Tooltip } from '@/components/ui';
import { useUiStore } from '@/store/uiStore';
import { useAuth } from '@/hooks/useAuth';
import { authApi } from '@/features/auth/authApi';
import toast from 'react-hot-toast';
import type { ThemePreference } from '@/types/models';

const breadcrumbMap: Record<string, string> = {
  dashboard: 'Dashboard',
  analytics: 'Analytics',
  reports: 'Reports',
  users: 'Gestione Utenti',
  settings: 'Impostazioni',
};

export function Header() {
  const location = useLocation();
  const { setSidebarMobileOpen, setTheme, theme, wsConnected } = useUiStore();
  const { user, logout } = useAuth();

  const segments = location.pathname.split('/').filter(Boolean);
  const breadcrumbs = segments.map((seg, i) => ({
    label: breadcrumbMap[seg] ?? seg,
    href: '/' + segments.slice(0, i + 1).join('/'),
    isLast: i === segments.length - 1,
  }));

  async function handleLogout() {
    try {
      await authApi.logout();
    } finally {
      logout();
    }
    toast.success('Disconnesso con successo');
  }

  const themeItems = [
    { label: 'Chiaro', value: 'light', icon: <Sun size={14} /> },
    { label: 'Scuro', value: 'dark', icon: <Moon size={14} /> },
    { label: 'Sistema', value: 'system', icon: <Monitor size={14} /> },
  ];

  const userMenuItems = [
    { label: 'Profilo', value: 'profile' },
    { label: 'Impostazioni', value: 'settings' },
    { label: 'Disconnetti', value: 'logout', danger: true },
  ];

  return (
    <header className="h-16 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 flex items-center px-4 gap-4 shrink-0">
      {/* Mobile menu toggle */}
      <button
        onClick={() => setSidebarMobileOpen(true)}
        className="lg:hidden p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
        aria-label="Apri menu"
      >
        <Menu size={20} />
      </button>

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 flex-1">
        <Link
          to="/dashboard"
          className="text-sm text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
        >
          Home
        </Link>
        {breadcrumbs.map((crumb) => (
          <span key={crumb.href} className="flex items-center gap-1.5">
            <span className="text-gray-300 dark:text-gray-600">/</span>
            {crumb.isLast ? (
              <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                {crumb.label}
              </span>
            ) : (
              <Link
                to={crumb.href}
                className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                {crumb.label}
              </Link>
            )}
          </span>
        ))}
      </nav>

      <div className="flex items-center gap-2">
        {/* WebSocket indicator */}
        <Tooltip content={wsConnected ? 'Real-time connesso' : 'Real-time disconnesso'}>
          <div className="flex items-center">
            {wsConnected ? (
              <Wifi size={16} className="text-green-500" />
            ) : (
              <WifiOff size={16} className="text-gray-400" />
            )}
            {wsConnected && (
              <span className="ml-1 h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            )}
          </div>
        </Tooltip>

        {/* Theme switcher */}
        <Dropdown
          trigger={
            <button className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800">
              {theme === 'dark' ? (
                <Moon size={18} />
              ) : theme === 'light' ? (
                <Sun size={18} />
              ) : (
                <Monitor size={18} />
              )}
            </button>
          }
          items={themeItems}
          align="right"
          onSelect={(v) => setTheme(v as ThemePreference)}
        />

        {/* Notifications */}
        <button className="relative p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800">
          <Bell size={18} />
          <span className="absolute top-0.5 right-0.5 h-2 w-2 rounded-full bg-brand-600" />
        </button>

        {/* User menu */}
        <Dropdown
          trigger={
            <button className="flex items-center gap-2 pl-2">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-8 h-8 rounded-full object-cover"
                />
              ) : (
                <div
                  className={cn(
                    'w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center',
                    'text-xs font-semibold text-white',
                  )}
                >
                  {getInitials(user?.name ?? 'U')}
                </div>
              )}
              <div className="hidden sm:block text-left">
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100 leading-none">
                  {user?.name}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  {user?.roles[0] ?? 'viewer'}
                </p>
              </div>
            </button>
          }
          items={userMenuItems}
          align="right"
          onSelect={(v) => {
            if (v === 'logout') void handleLogout();
            if (v === 'settings') window.location.href = '/settings';
            if (v === 'profile') window.location.href = '/settings';
          }}
        />
      </div>
    </header>
  );
}
