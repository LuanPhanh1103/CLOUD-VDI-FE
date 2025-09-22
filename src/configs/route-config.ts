import { 
  LayoutDashboard, 
  Users, 
  Shield, 
  ShieldCheck,
  FolderKanban,
  Monitor,
  Settings,
  AppWindow
} from 'lucide-react';

export interface RouteConfig {
  path: string;
  name: string;
  icon: any;
  description: string;
  requiredPermissions?: string[];
  children?: RouteConfig[];
  isAdminOnly?: boolean;
}

export const routeConfig: RouteConfig[] = [
  {
    path: '/dashboard',
    name: 'Dashboard',
    icon: LayoutDashboard,
    description: 'Overview and analytics',
    requiredPermissions: ['view_dashboard', 'get_dashboard'], // Require dashboard permissions
  },
  {
    path: '/users',
    name: 'Users',
    icon: Users,
    description: 'User management',
    requiredPermissions: ['get_user', 'user', 'users'], // Any permission containing 'user' or 'get_user'
    children: [
      {
        path: '/users/add',
        name: 'Add User',
        icon: Users,
        description: 'Create new user',
        requiredPermissions: ['create_user', 'user_create', 'user_management']
      },
      {
        path: '/users/:id/edit',
        name: 'Edit User',
        icon: Users,
        description: 'Edit existing user',
        requiredPermissions: ['update_user', 'user_update', 'user_edit']
      }
    ]
  },
  {
    path: '/roles',
    name: 'Roles',
    icon: ShieldCheck,
    description: 'Role management',
    requiredPermissions: ['get_role', 'role', 'roles'], // Any permission containing 'role' or 'get_role'
    isAdminOnly: true
  },
  {
    path: '/permissions',
    name: 'Permissions',
    icon: Shield,
    description: 'Permission management',
    requiredPermissions: ['get_permission', 'permission', 'permissions'], // Any permission containing 'permission' or 'get_permission'
  },
  {
    path: '/projects',
    name: 'Projects',
    icon: FolderKanban,
    description: 'Project management',
    requiredPermissions: ['get_project', 'project', 'projects'], // Any permission containing 'project' or 'get_project'
    children: [
      {
        path: '/projects/add',
        name: 'Add Project',
        icon: FolderKanban,
        description: 'Create new project',
        requiredPermissions: ['create_project', 'project_create', 'project_add']
      },
      {
        path: '/projects/:id/edit',
        name: 'Edit Project',
        icon: FolderKanban,
        description: 'Edit existing project',
        requiredPermissions: ['update_project', 'project_update', 'project_edit']
      },
      {
        path: '/projects/:id/members',
        name: 'Project Members',
        icon: FolderKanban,
        description: 'Manage project members',
        requiredPermissions: ['update_project', 'project_member', 'project_edit']
      }
    ]
  },
  {
    path: '/virtual-desktops',
    name: 'Virtual Desktops Admin',
    icon: Monitor,
    description: 'Virtual desktop management',
    requiredPermissions: ['get_virtualDesktop', 'virtual', 'vdi', 'desktop'], // Any permission containing these terms or 'get_virtualDesktop'
    isAdminOnly: true,
    children: [
      {
        path: '/virtual-desktops/:id',
        name: 'VDI Details',
        icon: Monitor,
        description: 'View VDI details',
        requiredPermissions: ['get_virtualDesktop', 'vdi_view', 'desktop_view']
      },
      {
        path: '/virtual-desktops/:id/edit',
        name: 'Edit VDI',
        icon: Monitor,
        description: 'Edit VDI configuration',
        requiredPermissions: ['update_virtualDesktop', 'vdi_edit', 'desktop_edit']
      }
    ]
  },
  {
    path: '/vdesktops',
    name: 'Virtual Desktops',
    icon: Monitor,
    description: 'Browse virtual desktops',
    requiredPermissions: ['get_virtualDesktop', 'virtual', 'vdi', 'desktop'],
    children: [
      {
        path: '/vdesktops/:id',
        name: 'VDI Details',
        icon: Monitor,
        description: 'View virtual desktop details',
        requiredPermissions: ['get_virtualDesktop', 'vdi_view', 'desktop_view']
      }
    ]
  },
  {
    path: '/apps',
    name: 'Apps',
    icon: AppWindow,
    description: 'Application management',
    requiredPermissions: ['get_app', 'app', 'apps'], // Any permission containing 'app' or 'get_app'
    children: [
      {
        path: '/apps/:code',
        name: 'App Details',
        icon: AppWindow,
        description: 'View app details',
        requiredPermissions: ['get_app', 'app_view', 'app_details']
      },
      {
        path: '/apps/:code/edit',
        name: 'Edit App',
        icon: AppWindow,
        description: 'Edit app configuration',
        requiredPermissions: ['update_app', 'app_edit', 'app_update']
      }
    ]
  },
  {
    path: '/settings',
    name: 'Settings',
    icon: Settings,
    description: 'System settings',
    isAdminOnly: true
  }
];

// Helper function to check if user can access a route
export const canAccessRoute = (route: RouteConfig, userPermissions: string[], isAdmin: boolean): boolean => {
  // Admin can access everything
  if (isAdmin) return true;
  
  // Check if route is admin only
  if (route.isAdminOnly) return false;
  
  // If no permissions required, allow access
  if (!route.requiredPermissions || route.requiredPermissions.length === 0) return true;
  
  // Check if user has any of the required permissions using pattern matching
  // Priority: exact match > get_* pattern > general pattern
  return route.requiredPermissions.some(requiredPermission => {
    // First check for exact matches
    if (userPermissions.some(p => p === requiredPermission)) return true;
    
    // Then check for get_* patterns (view permissions)
    if (requiredPermission.startsWith('get_')) {
      return userPermissions.some(p => 
        p === requiredPermission || 
        p.toLowerCase().includes(requiredPermission.toLowerCase())
      );
    }
    
    // Finally check for general pattern matching
    return userPermissions.some(userPermission => 
      userPermission.toLowerCase().includes(requiredPermission.toLowerCase())
    );
  });
};

// Helper function to get accessible routes for a user
export const getAccessibleRoutes = (userPermissions: string[], isAdmin: boolean): RouteConfig[] => {
  return routeConfig.filter(route => canAccessRoute(route, userPermissions, isAdmin));
};

// Helper function to flatten routes for easier navigation
export const getFlattenedRoutes = (routes: RouteConfig[]): RouteConfig[] => {
  const flattened: RouteConfig[] = [];
  
  const flatten = (routeList: RouteConfig[]) => {
    routeList.forEach(route => {
      flattened.push(route);
      if (route.children) {
        flatten(route.children);
      }
    });
  };
  
  flatten(routes);
  return flattened;
};
