import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ThemePreference } from '@/types/models';

interface UiState {
  theme: ThemePreference;
  sidebarCollapsed: boolean;
  sidebarMobileOpen: boolean;
  wsConnected: boolean;
}

interface UiActions {
  setTheme: (theme: ThemePreference) => void;
  toggleSidebar: () => void;
  setSidebarMobileOpen: (open: boolean) => void;
  setWsConnected: (connected: boolean) => void;
  applyTheme: () => void;
}

type UiStore = UiState & UiActions;

export const useUiStore = create<UiStore>()(
  persist(
    (set, get) => ({
      theme: 'system',
      sidebarCollapsed: false,
      sidebarMobileOpen: false,
      wsConnected: false,

      setTheme: (theme) => {
        set({ theme });
        get().applyTheme();
      },

      toggleSidebar: () =>
        set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),

      setSidebarMobileOpen: (sidebarMobileOpen) =>
        set({ sidebarMobileOpen }),

      setWsConnected: (wsConnected) => set({ wsConnected }),

      applyTheme: () => {
        const { theme } = get();
        const root = document.documentElement;
        if (theme === 'dark') {
          root.classList.add('dark');
        } else if (theme === 'light') {
          root.classList.remove('dark');
        } else {
          const prefersDark = window.matchMedia(
            '(prefers-color-scheme: dark)',
          ).matches;
          root.classList.toggle('dark', prefersDark);
        }
      },
    }),
    {
      name: 'ui-storage',
      partialize: (state) => ({
        theme: state.theme,
        sidebarCollapsed: state.sidebarCollapsed,
      }),
      onRehydrateStorage: () => (state) => {
        state?.applyTheme();
      },
    },
  ),
);
