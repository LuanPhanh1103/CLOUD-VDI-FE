import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { usePermissions } from '@/hooks/usePermissions';
import { PermissionName } from '@/types/auth';
import { TableLoading } from './loading-spinner';
import { canAccessRoute, RouteConfig } from '@/configs/route-config';

interface PermissionRouteProps {
  children: React.ReactNode;
  routeConfig: RouteConfig;
  redirectTo?: string;
  fallback?: React.ReactNode;
}

export const PermissionRoute: React.FC<PermissionRouteProps> = ({
  children,
  routeConfig,
  redirectTo = '/dashboard',
  fallback = <TableLoading />,
}) => {
  const { hasPermission, hasAnyPermission, hasAllPermissions, isAdmin, isAuthenticated, getAllPermissions } = usePermissions();
  const location = useLocation();

  // If not authenticated, redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check if user can access this route
  const userPermissions = getAllPermissions();
  const canAccess = canAccessRoute(routeConfig, userPermissions, isAdmin());

  if (canAccess) {
    return <>{children}</>;
  }

  // No permissions match, redirect or show fallback
  if (redirectTo) {
    return <Navigate to={redirectTo} replace />;
  }

  return <>{fallback}</>;
};

// Convenience components for common use cases
export const RequirePermissionRoute: React.FC<{
  permission: PermissionName;
  children: React.ReactNode;
  redirectTo?: string;
}> = ({ permission, children, redirectTo }) => (
  <PermissionRoute 
    routeConfig={{
      path: '',
      name: '',
      icon: null,
      description: '',
      requiredPermissions: [permission]
    }} 
    redirectTo={redirectTo}
  >
    {children}
  </PermissionRoute>
);

export const RequireAnyPermissionRoute: React.FC<{
  permissions: PermissionName[];
  children: React.ReactNode;
  redirectTo?: string;
}> = ({ permissions, children, redirectTo }) => (
  <PermissionRoute 
    routeConfig={{
      path: '',
      name: '',
      icon: null,
      description: '',
      requiredPermissions: permissions
    }} 
    redirectTo={redirectTo}
  >
    {children}
  </PermissionRoute>
);

export const RequireAllPermissionsRoute: React.FC<{
  permissions: PermissionName[];
  children: React.ReactNode;
  redirectTo?: string;
}> = ({ permissions, children, redirectTo }) => (
  <PermissionRoute 
    routeConfig={{
      path: '',
      name: '',
      icon: null,
      description: '',
      requiredPermissions: permissions
    }} 
    redirectTo={redirectTo}
  >
    {children}
  </PermissionRoute>
);

export const AdminOnlyRoute: React.FC<{
  children: React.ReactNode;
  redirectTo?: string;
}> = ({ children, redirectTo }) => (
  <PermissionRoute 
    routeConfig={{
      path: '',
      name: '',
      icon: null,
      description: '',
      isAdminOnly: true
    }} 
    redirectTo={redirectTo}
  >
    {children}
  </PermissionRoute>
);
