import { useAppsStore } from '@/stores/apps-store';
import { usePermissionsStore } from '@/stores/permissions-store';
import { useProjectsStore } from '@/stores/projects-store';
import { useUsersStore } from '@/stores/users-store';
import { useRolesStore } from '@/stores/roles-store';
import { useVirtualDesktopsStore } from '@/stores/virtual-desktops-store';
import { useRegionStore } from '@/stores/region-store';

/**
 * Clear all application stores to initial state
 * This function should be called when user logs out to prevent
 * data leakage between different user sessions
 */
export const clearAllStores = () => {
  try {
    // Clear apps store
    useAppsStore.getState().reset();
    
    // Clear permissions store
    usePermissionsStore.getState().reset();
    
    // Clear projects store
    useProjectsStore.getState().reset();
    
    // Clear users store
    useUsersStore.getState().reset();
    
    // Clear roles store
    useRolesStore.getState().reset();
    
    // Clear virtual desktops store
    useVirtualDesktopsStore.getState().reset();
    
    // Note: Region store is persisted and should not be cleared
    // as it's a user preference that should persist across sessions
    
    console.log('All stores cleared successfully');
  } catch (error) {
    console.error('Error clearing stores:', error);
  }
};
