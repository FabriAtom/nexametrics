import { useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';
import type { Permission, Role } from '@/types/auth';

export function useAuth() {
  const {
    user,
    isAuthenticated,
    isLoading,
    token,
    setUser,
    setToken,
    setLoading,
    logout,
    hasPermission: storeHasPermission,
    hasRole: storeHasRole,
    isAdmin: storeIsAdmin,
  } = useAuthStore();

  const hasPermission = useCallback(
    (permission: Permission) => storeHasPermission(permission),
    [storeHasPermission],
  );

  const hasRole = useCallback(
    (role: Role) => storeHasRole(role),
    [storeHasRole],
  );

  const isAdmin = storeIsAdmin();

  return {
    user,
    isAuthenticated,
    isLoading,
    token,
    setUser,
    setToken,
    setLoading,
    logout,
    hasPermission,
    hasRole,
    isAdmin,
  };
}
