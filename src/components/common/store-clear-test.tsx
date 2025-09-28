import React from 'react';
import { useAppsStore } from '@/stores/apps-store';
import { usePermissionsStore } from '@/stores/permissions-store';
import { useProjectsStore } from '@/stores/projects-store';
import { useUsersStore } from '@/stores/users-store';
import { useRolesStore } from '@/stores/roles-store';
import { useVirtualDesktopsStore } from '@/stores/virtual-desktops-store';
import { useAuthStore } from '@/stores/auth-store';
import { Button } from '@/components/ui/button';

/**
 * Test component to verify store clearing functionality
 * This component should only be used for development/testing
 */
export const StoreClearTest: React.FC = () => {
  const { logout } = useAuthStore();
  const appsStore = useAppsStore();
  const permissionsStore = usePermissionsStore();
  const projectsStore = useProjectsStore();
  const usersStore = useUsersStore();
  const rolesStore = useRolesStore();
  const virtualDesktopsStore = useVirtualDesktopsStore();

  const checkStoreStates = () => {
    console.log('=== Store States Check ===');
    console.log('Apps Store:', {
      apps: appsStore.apps.length,
      currentApp: appsStore.currentApp,
      isLoading: appsStore.isLoading,
    });
    console.log('Permissions Store:', {
      permissions: permissionsStore.permissions.length,
      selectedPermission: permissionsStore.selectedPermission,
      isLoading: permissionsStore.isLoading,
    });
    console.log('Projects Store:', {
      projects: projectsStore.projects.length,
      selectedProject: projectsStore.selectedProject,
      isLoading: projectsStore.isLoading,
    });
    console.log('Users Store:', {
      users: usersStore.users.length,
      selectedUser: usersStore.selectedUser,
      isLoading: usersStore.isLoading,
    });
    console.log('Roles Store:', {
      roles: rolesStore.roles.length,
      selectedRole: rolesStore.selectedRole,
      isLoading: rolesStore.isLoading,
    });
    console.log('Virtual Desktops Store:', {
      virtualDesktops: virtualDesktopsStore.virtualDesktops.length,
      isLoading: virtualDesktopsStore.isLoading,
    });
    console.log('========================');
  };

  const simulateDataLoad = () => {
    // Simulate loading some data into stores
    appsStore.setCurrentApp({ id: '1', name: 'Test App' } as any);
    permissionsStore.setSelectedPermission({ name: 'TEST_PERMISSION' } as any);
    projectsStore.setSelectedProject({ id: '1', name: 'Test Project' } as any);
    usersStore.setSelectedUser({ id: '1', username: 'testuser' } as any);
    rolesStore.setSelectedRole({ name: 'TEST_ROLE' } as any);
    
    console.log('Data loaded into stores');
    checkStoreStates();
  };

  const testLogout = () => {
    console.log('Testing logout...');
    logout();
    console.log('Logout completed');
    checkStoreStates();
  };

  return (
    <div className="p-4 border rounded-lg bg-gray-50">
      <h3 className="text-lg font-semibold mb-4">Store Clear Test</h3>
      <div className="space-y-2">
        <Button onClick={checkStoreStates} variant="outline" size="sm">
          Check Store States
        </Button>
        <Button onClick={simulateDataLoad} variant="outline" size="sm">
          Simulate Data Load
        </Button>
        <Button onClick={testLogout} variant="destructive" size="sm">
          Test Logout (Clear All)
        </Button>
      </div>
      <p className="text-sm text-gray-600 mt-2">
        Check browser console for store state logs
      </p>
    </div>
  );
};
