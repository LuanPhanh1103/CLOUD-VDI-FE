import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import localizedFormat from 'dayjs/plugin/localizedFormat'
import { 
  PermissionName, 
  CORE_PERMISSIONS,
  User
} from "@/types"

// Extend dayjs with plugins
dayjs.extend(relativeTime)
dayjs.extend(localizedFormat)

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Deep compare two objects to check if they are equal
 * More efficient than JSON.stringify comparison
 */
export function deepEqual(obj1: any, obj2: any): boolean {
  if (obj1 === obj2) return true;
  
  if (obj1 == null || obj2 == null) return obj1 === obj2;
  
  if (typeof obj1 !== typeof obj2) return false;
  
  if (typeof obj1 !== 'object') return obj1 === obj2;
  
  if (Array.isArray(obj1) !== Array.isArray(obj2)) return false;
  
  if (Array.isArray(obj1)) {
    if (obj1.length !== obj2.length) return false;
    for (let i = 0; i < obj1.length; i++) {
      if (!deepEqual(obj1[i], obj2[i])) return false;
    }
    return true;
  }
  
  const keys1 = Object.keys(obj1);
  const keys2 = Object.keys(obj2);
  
  if (keys1.length !== keys2.length) return false;
  
  for (const key of keys1) {
    if (!keys2.includes(key)) return false;
    if (!deepEqual(obj1[key], obj2[key])) return false;
  }
  
  return true;
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}


export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers
    const textArea = document.createElement('textarea');
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
      document.body.removeChild(textArea);
      return true;
    } catch {
      document.body.removeChild(textArea);
      return false;
    }
  }
}

// Date formatting utilities using dayjs
export function formatDate(date: Date | string | dayjs.Dayjs, format: string = 'MMM D, YYYY'): string {
  return dayjs(date).format(format);
}

export function formatDateTime(date: Date | string | dayjs.Dayjs, format: string = 'MMM D, YYYY h:mm A'): string {
  return dayjs(date).format(format);
}

export function formatRelativeTime(date: Date | string | dayjs.Dayjs): string {
  return dayjs(date).fromNow();
}

export function formatTime(date: Date | string | dayjs.Dayjs, format: string = 'h:mm A'): string {
  return dayjs(date).format(format);
}

export function formatFullDateTime(date: Date | string | dayjs.Dayjs): string {
  return dayjs(date).format('MMMM D, YYYY [at] h:mm A');
}

export function isToday(date: Date | string | dayjs.Dayjs): boolean {
  return dayjs(date).isSame(dayjs(), 'day');
}

export function isYesterday(date: Date | string | dayjs.Dayjs): boolean {
  return dayjs(date).isSame(dayjs().subtract(1, 'day'), 'day');
}


export function removeTrailingSlash(url: string | undefined): string {
  return url ? url.replace(/\/+$/, "") : "";
}

// Permission checking utilities - working with dynamic permissions from API
export const hasPermission = (user: User | null, permission: PermissionName): boolean => {
  if (!user) return false;
  
  // Admin permission can do everything
  if (user.roles?.some(role => role.permissions?.some(p => p.name === 'admin'))) return true;
  
  // Check if user has the specific permission through roles
  return user.roles?.some(role => 
    role.permissions?.some(p => p.name === permission)
  ) || false;
};

export const hasAnyPermission = (user: User | null, permissions: PermissionName[]): boolean => {
  if (!user) return false;
  
  // Admin permission can do everything
  if (user.roles?.some(role => role.permissions?.some(p => p.name === 'admin'))) return true;
  
  // Check if user has any of the specified permissions through roles
  return permissions.some(permission => 
    user.roles?.some(role => 
      role.permissions?.some(p => p.name === permission)
    )
  );
};

export const hasAllPermissions = (user: User | null, permissions: PermissionName[]): boolean => {
  if (!user) return false;
  
  // Admin permission can do everything
  if (user.roles?.some(role => role.permissions?.some(p => p.name === 'admin'))) return true;
  
  // Check if user has all of the specified permissions through roles
  return permissions.every(permission => 
    user.roles?.some(role => 
      role.permissions?.some(p => p.name === permission)
    )
  );
};

export const isAdmin = (user: User | null): boolean => {
  if (!user) return false;
  
  // Check if user has admin permission through any role
  return user.roles?.some(role => 
    role.permissions?.some(permission => permission.name === 'admin')
  ) || false;
};

// Dynamic module-based permission checks - using permission patterns
export const canManageModule = (user: User | null, moduleName: string): boolean => {
  if (!user) return false;
  
  // Check if user has any role with the required module permission
  return user.roles?.some(role => 
    role.permissions?.some(permission => 
      permission.name.toLowerCase().includes(moduleName.toLowerCase())
    )
  ) || false;
};

// Specific module checks using common patterns
export const canManageUsers = (user: User | null): boolean => {
  return canManageModule(user, 'user') || hasAnyPermission(user, ['user', 'users']);
};

export const canManageRoles = (user: User | null): boolean => {
  return canManageModule(user, 'role') || hasAnyPermission(user, ['role', 'roles']);
};

export const canManageProjects = (user: User | null): boolean => {
  return canManageModule(user, 'project') || hasAnyPermission(user, ['project', 'projects']);
};

export const canManageVirtualDesktops = (user: User | null): boolean => {
  return canManageModule(user, 'virtual') || canManageModule(user, 'vdi') || hasAnyPermission(user, ['virtual', 'vdi', 'desktop']);
};

export const canManageOpenStack = (user: User | null): boolean => {
  return canManageModule(user, 'openstack') || hasAnyPermission(user, ['openstack', 'instance', 'flavor', 'image']);
};

// Helper to get all permissions for a specific module
export const getModulePermissions = (user: User | null, moduleName: string): PermissionName[] => {
  if (!user) return [];
  
  const modulePermissions: PermissionName[] = [];
  
  user.roles?.forEach(role => {
    role.permissions?.forEach(permission => {
      if (permission.name.toLowerCase().includes(moduleName.toLowerCase())) {
        modulePermissions.push(permission.name as PermissionName);
      }
    });
  });
  
  return [...new Set(modulePermissions)]; // Remove duplicates
};

// Helper to check if user has specific action permission
export const canPerformAction = (user: User | null, action: string, resource?: string): boolean => {
  if (!user) return false;
  
  // Admin can perform any action
  if (user.roles?.some(role => role.permissions?.some(p => p.name === 'admin'))) return true;
  
  if (resource) {
    // Check for specific resource action (e.g., "create_user", "delete_project")
    const specificPermission = `${action}_${resource}`;
    if (hasPermission(user, specificPermission)) return true;
  }
  
  // Check for general action permission (e.g., "create", "delete")
  return hasPermission(user, action);
};

// Common action checks
export const canCreate = (user: User | null, resource?: string): boolean => {
  return canPerformAction(user, 'create', resource);
};

export const canRead = (user: User | null, resource?: string): boolean => {
  return canPerformAction(user, 'get', resource) || canPerformAction(user, 'read', resource) || canPerformAction(user, 'view', resource);
};

export const canUpdate = (user: User | null, resource?: string): boolean => {
  return canPerformAction(user, 'update', resource) || canPerformAction(user, 'edit', resource) || canPerformAction(user, 'modify', resource);
};

export const canDelete = (user: User | null, resource?: string): boolean => {
  return canPerformAction(user, 'delete', resource) || canPerformAction(user, 'remove', resource);
};

// Helper functions for specific action permissions
export const canViewUsers = (user: User | null): boolean => {
  return hasAnyPermission(user, ['get_user', 'user', 'users']);
};

export const canCreateUsers = (user: User | null): boolean => {
  return hasAnyPermission(user, ['create_user', 'user_create']);
};

export const canUpdateUsers = (user: User | null): boolean => {
  return hasAnyPermission(user, ['update_user', 'user_update', 'user_edit']);
};

export const canDeleteUsers = (user: User | null): boolean => {
  return hasAnyPermission(user, ['delete_user', 'user_delete', 'user_remove']);
};

export const canViewRoles = (user: User | null): boolean => {
  return hasAnyPermission(user, ['get_role', 'role', 'roles']);
};

export const canViewPermissions = (user: User | null): boolean => {
  return hasAnyPermission(user, ['get_permission', 'permission', 'permissions']);
};

export const canViewProjects = (user: User | null): boolean => {
  return hasAnyPermission(user, ['get_project', 'project', 'projects']);
};

export const canCreateProjects = (user: User | null): boolean => {
  return hasAnyPermission(user, ['create_project', 'project_create', 'project_add']);
};

export const canUpdateProjects = (user: User | null): boolean => {
  return hasAnyPermission(user, ['update_project', 'project_update', 'project_edit']);
};

export const canViewVirtualDesktops = (user: User | null): boolean => {
  return hasAnyPermission(user, ['get_virtualDesktop', 'virtual', 'vdi', 'desktop']);
};

export const canCreateVirtualDesktops = (user: User | null): boolean => {
  return hasAnyPermission(user, ['create_virtualDesktop', 'virtual_create', 'vdi_create']);
};

export const canUpdateVirtualDesktops = (user: User | null): boolean => {
  return hasAnyPermission(user, ['update_virtualDesktop', 'virtual_update', 'vdi_update']);
};

export const canViewApps = (user: User | null): boolean => {
  return hasAnyPermission(user, ['get_app', 'app', 'apps']);
};

// Project member management permissions
export const canCreateProjectMembers = (user: User | null): boolean => {
  return hasAnyPermission(user, ['create_projects_member']);
};

export const canDeleteProjectMembers = (user: User | null): boolean => {
  return hasAnyPermission(user, ['delete_projects_member']);
};

export const canUpdateProjectMembers = (user: User | null): boolean => {
  return hasAnyPermission(user, ['update_projects_member']);
};

export const canViewProjectMembers = (user: User | null): boolean => {
  return hasAnyPermission(user, ['get_projects_member']);
};

// Generic member management permissions (for any resource)
export const canCreateMembers = (user: User | null, resource?: string): boolean => {
  if (!resource) {
    return hasAnyPermission(user, ['create_member', 'member_create', 'add_member']);
  }
  return hasAnyPermission(user, [`create_${resource}_member`, `${resource}_member_create`, `add_${resource}_member`]);
};

export const canDeleteMembers = (user: User | null, resource?: string): boolean => {
  if (!resource) {
    return hasAnyPermission(user, ['delete_member', 'member_delete', 'remove_member']);
  }
  return hasAnyPermission(user, [`delete_${resource}_member`, `${resource}_member_delete`, `remove_${resource}_member`]);
};

export const canUpdateMembers = (user: User | null, resource?: string): boolean => {
  if (!resource) {
    return hasAnyPermission(user, ['update_member', 'member_update', 'edit_member']);
  }
  return hasAnyPermission(user, [`update_${resource}_member`, `${resource}_member_update`, `edit_${resource}_member`]);
};

export const canViewMembers = (user: User | null, resource?: string): boolean => {
  if (!resource) {
    return hasAnyPermission(user, ['get_member', 'member_view', 'view_member']);
  }
  return hasAnyPermission(user, [`get_${resource}_member`, `${resource}_member_view`, `view_${resource}_member`]);
};
