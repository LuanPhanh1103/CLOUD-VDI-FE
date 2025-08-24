import React from 'react';
import { usePermissions } from '@/hooks/usePermissions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export const PermissionInfo: React.FC = () => {
  const { user, isAdmin, hasPermission, getAllPermissions, canManageModule } = usePermissions();

  if (!user) {
    return null;
  }

  const userPermissions = getAllPermissions();
  const allPermissions = userPermissions;

  // Group permissions by module
  const moduleGroups = userPermissions.reduce((groups: Record<string, string[]>, permission) => {
    const parts = permission.split('_');
    if (parts.length >= 2) {
      const module = parts[1]; // e.g., "create_user" -> "user"
      if (!groups[module]) groups[module] = [];
      groups[module].push(permission);
    } else {
      if (!groups['other']) groups['other'] = [];
      groups['other'].push(permission);
    }
    return groups;
  }, {});

  return (
    <Card className="w-full max-w-4xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Permission Information
          {isAdmin() && (
            <Badge variant="default" className="bg-green-600">
              Admin
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <h4 className="font-semibold mb-2">User Details</h4>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>Username: {user.username}</div>
            <div>Role: {user.roles?.map(role => role.name).join(', ') || 'No role assigned'}</div>
            <div>Email: {user.email}</div>
            <div>Total Permissions: {userPermissions.length}</div>
          </div>
        </div>

        <div>
          <h4 className="font-semibold mb-2">Module Access</h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {Object.keys(moduleGroups).map((module) => (
              <div key={module} className="flex items-center gap-2">
                <Badge 
                  variant={canManageModule(module) ? "default" : "secondary"}
                  className={canManageModule(module) ? "bg-green-600" : "bg-gray-400"}
                >
                  {canManageModule(module) ? "✓" : "✗"}
                </Badge>
                <span className="text-xs capitalize">{module}</span>
                <span className="text-xs text-gray-500">({moduleGroups[module].length})</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-semibold mb-2">All User Permissions</h4>
          <div className="flex flex-wrap gap-1">
            {userPermissions.map((permission) => (
              <Badge key={permission} variant="outline">
                {permission}
              </Badge>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-semibold mb-2">Permission Groups</h4>
          {Object.entries(moduleGroups).map(([module, permissions]) => (
            <div key={module} className="mb-3">
              <h5 className="font-medium text-sm capitalize mb-1">{module}</h5>
              <div className="flex flex-wrap gap-1">
                {permissions.map((permission) => (
                  <Badge key={permission} variant="secondary" className="text-xs">
                    {permission}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

// Compact version for sidebar or header
export const PermissionInfoCompact: React.FC = () => {
  const { user, isAdmin, getAllPermissions } = usePermissions();

  if (!user) {
    return null;
  }

  const userPermissions = getAllPermissions();

  return (
    <div className="flex items-center gap-2 text-sm">
      <span>{user.username}</span>
      {isAdmin() && (
        <Badge variant="default" className="bg-green-600 text-xs">
          Admin
        </Badge>
      )}
      <Badge variant="outline" className="text-xs">
        {userPermissions.length} perms
      </Badge>
    </div>
  );
};
