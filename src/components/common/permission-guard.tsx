import React from 'react';
import { usePermissions } from '@/hooks/usePermissions';
import { PermissionName } from '@/types/auth';

interface PermissionGuardProps {
  children: React.ReactNode;
  permission?: PermissionName;
  permissions?: PermissionName[];
  requireAll?: boolean;
  fallback?: React.ReactNode;
  showIfAdmin?: boolean;
}

export const PermissionGuard: React.FC<PermissionGuardProps> = ({
  children,
  permission,
  permissions,
  requireAll = false,
  fallback = null,
  showIfAdmin = true,
}) => {
  const { hasPermission, hasAnyPermission, hasAllPermissions, isAdmin } = usePermissions();

  // If showIfAdmin is true and user is admin, always show
  if (showIfAdmin && isAdmin()) {
    return <>{children}</>;
  }

  // Check single permission
  if (permission && hasPermission(permission)) {
    return <>{children}</>;
  }

  // Check multiple permissions
  if (permissions) {
    if (requireAll) {
      if (hasAllPermissions(permissions)) {
        return <>{children}</>;
      }
    } else {
      if (hasAnyPermission(permissions)) {
        return <>{children}</>;
      }
    }
  }

  // No permissions match, show fallback or nothing
  return <>{fallback}</>;
};

// Convenience components for common use cases
export const RequirePermission: React.FC<{
  permission: PermissionName;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}> = ({ permission, children, fallback }) => (
  <PermissionGuard permission={permission} fallback={fallback}>
    {children}
  </PermissionGuard>
);

export const RequireAnyPermission: React.FC<{
  permissions: PermissionName[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}> = ({ permissions, children, fallback }) => (
  <PermissionGuard permissions={permissions} fallback={fallback}>
    {children}
  </PermissionGuard>
);

export const RequireAllPermissions: React.FC<{
  permissions: PermissionName[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}> = ({ permissions, children, fallback }) => (
  <PermissionGuard permissions={permissions} requireAll fallback={fallback}>
    {children}
  </PermissionGuard>
);

export const AdminOnly: React.FC<{
  children: React.ReactNode;
  fallback?: React.ReactNode;
}> = ({ children, fallback }) => (
  <PermissionGuard permissions={[]} showIfAdmin={true} fallback={fallback}>
    {children}
  </PermissionGuard>
);
