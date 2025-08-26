import { useAuthStore } from "@/stores/auth-store";
import { 
  hasPermission, 
  hasAnyPermission, 
  hasAllPermissions, 
  isAdmin,
  canManageUsers,
  canManageRoles,
  canManageProjects,
  canManageVirtualDesktops,
  canManageOpenStack,
  canManageModule,
  getModulePermissions,
  canCreate,
  canRead,
  canUpdate,
  canDelete,
  canPerformAction,
  // New specific permission helpers
  canViewUsers,
  canCreateUsers,
  canUpdateUsers,
  canDeleteUsers,
  canViewRoles,
  canViewPermissions,
  canViewProjects,
  canCreateProjects,
  canUpdateProjects,
  canViewVirtualDesktops,
  canCreateVirtualDesktops,
  canUpdateVirtualDesktops,
  canViewApps,
  // Project member management permissions
  canCreateProjectMembers,
  canDeleteProjectMembers,
  canUpdateProjectMembers,
  canViewProjectMembers,
  // Generic member management permissions
  canCreateMembers,
  canDeleteMembers,
  canUpdateMembers,
  canViewMembers
} from "@/lib/utils";
import { PermissionName } from "@/types/auth";

export const usePermissions = () => {
  const { user } = useAuthStore();

  return {
    // Basic permission checks
    hasPermission: (permission: PermissionName) => hasPermission(user, permission),
    hasAnyPermission: (permissions: PermissionName[]) => hasAnyPermission(user, permissions),
    hasAllPermissions: (permissions: PermissionName[]) => hasAllPermissions(user, permissions),
    isAdmin: () => isAdmin(user),
    
    // Module-based permission checks
    canManageUsers: () => canManageUsers(user),
    canManageRoles: () => canManageRoles(user),
    canManageProjects: () => canManageProjects(user),
    canManageVirtualDesktops: () => canManageVirtualDesktops(user),
    canManageOpenStack: () => canManageOpenStack(user),
    
    // Dynamic module management
    canManageModule: (moduleName: string) => canManageModule(user, moduleName),
    getModulePermissions: (moduleName: string) => getModulePermissions(user, moduleName),
    
    // Action-based permission checks
    canCreate: (resource?: string) => canCreate(user, resource),
    canRead: (resource?: string) => canRead(user, resource),
    canUpdate: (resource?: string) => canUpdate(user, resource),
    canDelete: (resource?: string) => canDelete(user, resource),
    canPerformAction: (action: string, resource?: string) => canPerformAction(user, action, resource),
    
    // Specific permission helpers
    canViewUsers: () => canViewUsers(user),
    canCreateUsers: () => canCreateUsers(user),
    canUpdateUsers: () => canUpdateUsers(user),
    canDeleteUsers: () => canDeleteUsers(user),
    canViewRoles: () => canViewRoles(user),
    canViewPermissions: () => canViewPermissions(user),
    canViewProjects: () => canViewProjects(user),
    canCreateProjects: () => canCreateProjects(user),
    canUpdateProjects: () => canUpdateProjects(user),
    canViewVirtualDesktops: () => canViewVirtualDesktops(user),
    canCreateVirtualDesktops: () => canCreateVirtualDesktops(user),
    canUpdateVirtualDesktops: () => canUpdateVirtualDesktops(user),
    canViewApps: () => canViewApps(user),
    
    // Project member management permissions
    canCreateProjectMembers: () => canCreateProjectMembers(user),
    canDeleteProjectMembers: () => canDeleteProjectMembers(user),
    canUpdateProjectMembers: () => canUpdateProjectMembers(user),
    canViewProjectMembers: () => canViewProjectMembers(user),
    
    // Generic member management permissions
    canCreateMembers: (resource?: string) => canCreateMembers(user, resource),
    canDeleteMembers: (resource?: string) => canDeleteMembers(user, resource),
    canUpdateMembers: (resource?: string) => canUpdateMembers(user, resource),
    canViewMembers: (resource?: string) => canViewMembers(user, resource),
    
    // User info
    user,
    isAuthenticated: !!user,
    
    // Get all user permissions
    getAllPermissions: () => {
      if (!user) return [];
      const permissions: string[] = [];
      user.roles?.forEach(role => {
        role.permissions?.forEach(permission => {
          permissions.push(permission.name);
        });
      });
      return [...new Set(permissions)]; // Remove duplicates
    },
    
    // Check if user has permission by pattern
    hasPermissionPattern: (pattern: string) => {
      if (!user) return false;
      if (isAdmin(user)) return true;
      return user.roles?.some(role => 
        role.permissions?.some(p => p.name.toLowerCase().includes(pattern.toLowerCase()))
      ) || false;
    }
  };
};
