import React, { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/auth-store';
import { usePermissions } from '@/hooks/usePermissions';
import { LoaderCircle } from 'lucide-react';

export function AuthRedirect() {
  const { isAuthenticated, isLoading, checkAuth } = useAuthStore();
  const { hasAnyPermission, getAllPermissions } = usePermissions();

  useEffect(() => {
    // Check authentication status on mount
    checkAuth();
  }, [checkAuth]);

  // Show loading while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <LoaderCircle className="h-12 w-12 text-blue-600 animate-spin mx-auto" />
          <p className="mt-2 text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Redirect based on authentication status
  if (isAuthenticated) {
    // Check if user has dashboard access
    const hasDashboardAccess = hasAnyPermission(['view_dashboard', 'get_dashboard']);
    
    if (hasDashboardAccess) {
      return <Navigate to="/dashboard" replace />;
    } else {
      // Find first accessible route or redirect to a fallback
      const userPermissions = getAllPermissions();
      if (userPermissions.length > 0) {
        // Try to find any accessible route based on user permissions
        const routePermissionMap = [
          { route: '/users', patterns: ['user', 'users'] },
          { route: '/projects', patterns: ['project', 'projects'] },
          { route: '/virtual-desktops', patterns: ['virtual', 'vdi', 'desktop'] },
          { route: '/roles', patterns: ['role', 'roles'] },
          { route: '/permissions', patterns: ['permission', 'permissions'] }
        ];
        
        for (const { route, patterns } of routePermissionMap) {
          if (patterns.some(pattern => 
            userPermissions.some(p => p.toLowerCase().includes(pattern.toLowerCase()))
          )) {
            return <Navigate to={route} replace />;
          }
        }
      }
      // If no accessible routes found, redirect to access denied
      return <Navigate to="/access-denied" replace />;
    }
  } else {
    return <Navigate to="/login" replace />;
  }
}
