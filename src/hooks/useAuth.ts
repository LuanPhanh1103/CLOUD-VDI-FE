import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/auth-store';

export function useAuth(requireAuth: boolean = true) {
  const navigate = useNavigate();
  const {
    user,
    isAuthenticated,
    isLoading,
    login,
    logout,
    checkAuth
  } = useAuthStore();

  useEffect(() => {
    // Check authentication status on mount
    if (!isAuthenticated && !isLoading) {
      checkAuth();
    }
  }, [isAuthenticated, isLoading, checkAuth]);

  useEffect(() => {
    // Redirect to login if authentication is required but user is not authenticated
    if (requireAuth && !isLoading && !isAuthenticated) {
      navigate('/login', { replace: true });
    }
  }, [requireAuth, isLoading, isAuthenticated, navigate]);

  useEffect(() => {
    // Redirect authenticated users away from auth pages
    if (!requireAuth && isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [requireAuth, isAuthenticated, navigate]);

  return {
    user,
    isAuthenticated,
    isLoading,
    login,
    logout,
    // Helper functions
    isAdmin: user?.roles?.some(role => 
      role.permissions?.some(p => p.name === 'ADMIN')
    ) || false,
    isSuperAdmin: user?.roles?.some(role => 
      role.permissions?.some(p => p.name === 'SUPER_ADMIN')
    ) || false,
    hasPermission: (permission: string) => 
      user?.roles?.some(role => 
        role.permissions?.some(p => p.name === permission)
      ) || false,
  };
}

// Hook for pages that require authentication
export function useRequireAuth() {
  return useAuth(true);
}

// Hook for auth pages (login, register) that should redirect if already authenticated
export function useAuthPages() {
  return useAuth(false);
}
