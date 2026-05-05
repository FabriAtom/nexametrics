import { useEffect, type ReactNode } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { authApi } from '@/features/auth/authApi';

interface AppInitializerProps {
  children: ReactNode;
}

export function AppInitializer({ children }: AppInitializerProps) {
  const { token, setUser, setLoading, logout } = useAuthStore();
  const { applyTheme } = useUiStore();

  useEffect(() => {
    applyTheme();
  }, [applyTheme]);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    setLoading(true);
    authApi
      .me()
      .then((user) => setUser(user))
      .catch(() => {
        logout();
      });
  }, [token, setUser, setLoading, logout]);

  return <>{children}</>;
}
