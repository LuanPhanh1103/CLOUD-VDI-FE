import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  PermissionGuard, 
  RequirePermission, 
  RequireAnyPermission, 
  RequireAllPermissions, 
  AdminOnly 
} from './permission-guard';
import { usePermissions } from '@/hooks/usePermissions';

export const PermissionDemo: React.FC = () => {
  const { getAllPermissions, canManageModule, canCreate, canRead, canUpdate, canDelete } = usePermissions();
  const userPermissions = getAllPermissions();

  // Get some example permissions for demo
  const userPermissionsExample = userPermissions.filter(p => p.includes('user')).slice(0, 3);
  const projectPermissionsExample = userPermissions.filter(p => p.includes('project')).slice(0, 3);
  const vdiPermissionsExample = userPermissions.filter(p => p.includes('virtual') || p.includes('vdi')).slice(0, 3);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Dynamic Permission System Demo</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-gray-600">
            This component demonstrates how to use the dynamic permission system with permissions from API.
          </p>
          <div className="text-sm text-gray-600">
            <strong>Total User Permissions:</strong> {userPermissions.length}
          </div>
        </CardContent>
      </Card>

      {/* Single Permission Check */}
      <Card>
        <CardHeader>
          <CardTitle>Single Permission Check</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {userPermissionsExample.map((permission) => (
            <RequirePermission key={permission} permission={permission}>
              <Button variant="default">
                {permission} (requires {permission} permission)
              </Button>
            </RequirePermission>
          ))}

          <RequirePermission permission="admin">
            <Button variant="outline" className="bg-yellow-100">
              Admin Action (requires admin permission)
            </Button>
          </RequirePermission>
        </CardContent>
      </Card>

      {/* Module-based Permission Checks */}
      <Card>
        <CardHeader>
          <CardTitle>Module-based Permission Checks</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h4 className="font-medium">User Management</h4>
            <div className="flex gap-2">
              {canCreate('user') && (
                <Button variant="default">Create User</Button>
              )}
              {canRead('user') && (
                <Button variant="outline">View Users</Button>
              )}
              {canUpdate('user') && (
                <Button variant="outline">Edit User</Button>
              )}
              {canDelete('user') && (
                <Button variant="destructive">Delete User</Button>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="font-medium">Project Management</h4>
            <div className="flex gap-2">
              {canCreate('project') && (
                <Button variant="default">Create Project</Button>
              )}
              {canRead('project') && (
                <Button variant="outline">View Projects</Button>
              )}
              {canUpdate('project') && (
                <Button variant="outline">Edit Project</Button>
              )}
              {canDelete('project') && (
                <Button variant="destructive">Delete Project</Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Multiple Permissions - Any */}
      <Card>
        <CardHeader>
          <CardTitle>Any Permission Check</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {userPermissionsExample.length > 0 && (
            <RequireAnyPermission permissions={userPermissionsExample}>
              <Button variant="default">
                User Management (requires any user permission)
              </Button>
            </RequireAnyPermission>
          )}

          {projectPermissionsExample.length > 0 && (
            <RequireAnyPermission permissions={projectPermissionsExample}>
              <Button variant="outline">
                Project Access (requires any project permission)
              </Button>
            </RequireAnyPermission>
          )}
        </CardContent>
      </Card>

      {/* Multiple Permissions - All */}
      <Card>
        <CardHeader>
          <CardTitle>All Permissions Check</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {userPermissionsExample.length >= 2 && (
            <RequireAllPermissions permissions={userPermissionsExample.slice(0, 2)}>
              <Button variant="default">
                Full User Management (requires all specified permissions)
              </Button>
            </RequireAllPermissions>
          )}

          {projectPermissionsExample.length >= 2 && (
            <RequireAllPermissions permissions={projectPermissionsExample.slice(0, 2)}>
              <Button variant="outline">
                Project Admin (requires all specified permissions)
              </Button>
            </RequireAllPermissions>
          )}
        </CardContent>
      </Card>

      {/* Admin Only */}
      <Card>
        <CardHeader>
          <CardTitle>Admin Only Actions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <AdminOnly>
            <Button variant="default" className="bg-purple-600 hover:bg-purple-700">
              System Settings (Admin only)
            </Button>
          </AdminOnly>

          <AdminOnly>
            <Button variant="outline" className="border-purple-600 text-purple-600">
              Global Configuration (Admin only)
            </Button>
          </AdminOnly>
        </CardContent>
      </Card>

      {/* Dynamic Module Access */}
      <Card>
        <CardHeader>
          <CardTitle>Dynamic Module Access</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <h4 className="font-medium">User Module</h4>
              <div className="text-sm">
                Can manage: {canManageModule('user') ? '✓' : '✗'}
              </div>
              <div className="text-xs text-gray-500">
                Permissions: {userPermissions.filter(p => p.includes('user')).join(', ')}
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium">Project Module</h4>
              <div className="text-sm">
                Can manage: {canManageModule('project') ? '✓' : '✗'}
              </div>
              <div className="text-xs text-gray-500">
                Permissions: {userPermissions.filter(p => p.includes('project')).join(', ')}
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium">VDI Module</h4>
              <div className="text-sm">
                Can manage: {canManageModule('virtual') || canManageModule('vdi') ? '✓' : '✗'}
              </div>
              <div className="text-xs text-gray-500">
                Permissions: {userPermissions.filter(p => p.includes('virtual') || p.includes('vdi')).join(', ')}
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium">OpenStack Module</h4>
              <div className="text-sm">
                Can manage: {canManageModule('openstack') ? '✓' : '✗'}
              </div>
              <div className="text-xs text-gray-500">
                Permissions: {userPermissions.filter(p => p.includes('openstack')).join(', ')}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Conditional Rendering with Fallback */}
      <Card>
        <CardHeader>
          <CardTitle>Conditional Rendering with Fallback</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <PermissionGuard 
            permission="create_virtualDesktop"
            fallback={
              <div className="p-4 bg-gray-100 rounded-md text-gray-600">
                You don't have permission to create Virtual Desktops Admin.
              </div>
            }
          >
            <Button variant="default">
              Create Virtual Desktop
            </Button>
          </PermissionGuard>

          <PermissionGuard 
            permissions={userPermissionsExample.slice(0, 2)}
            fallback={
              <div className="p-4 bg-yellow-100 rounded-md text-yellow-800">
                You need user management permissions to access this section.
              </div>
            }
          >
            <Button variant="outline">
              User Management
            </Button>
          </PermissionGuard>
        </CardContent>
      </Card>
    </div>
  );
};
