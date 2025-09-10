import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";
import { usePermissions } from "@/hooks/usePermissions";
import { LogOut, Menu } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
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

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function Sidebar({ isOpen, onToggle }: SidebarProps) {
  const location = useLocation();
  const pathname = location.pathname;
  const { user, logout } = useAuthStore();
  const { 
    isAdmin, 
    canViewUsers,
    canViewRoles,
    canViewPermissions,
    canViewProjects,
    canViewVirtualDesktops,
    canViewApps
  } = usePermissions();

  const handleLogout = () => {
    logout();
    // Redirect will be handled by auth guard
  };

  // Define navigation items with permission checks
  const navigationItems = [
    {
      path: '/dashboard',
      name: 'Dashboard',
      icon: LayoutDashboard,
      description: 'Overview and analytics',
      visible: isAdmin(),
    },
    {
      path: '/users',
      name: 'Users',
      icon: Users,
      description: 'User management',
      visible: canViewUsers(),
    },
    {
      path: '/roles',
      name: 'Roles',
      icon: ShieldCheck,
      description: 'Role management',
      visible: canViewRoles(),
    },
    {
      path: '/permissions',
      name: 'Permissions',
      icon: Shield,
      description: 'Permission management',
      visible: canViewPermissions(),
    },
    {
      path: '/projects',
      name: 'Projects',
      icon: FolderKanban,
      description: 'Project management',
      visible: canViewProjects(),
    },
    {
      path: '/vdesktops',
      name: 'Virtual Desktops',
      icon: Monitor,
      description: 'Browse virtual desktops',
      visible: canViewVirtualDesktops(),
    },
    {
      path: '/virtual-desktops',
      name: 'Virtual Desktops Admin',
      icon: Monitor,
      description: 'Virtual desktop management',
      visible: isAdmin(),
    },
    {
      path: '/apps',
      name: 'Apps',
      icon: AppWindow,
      description: 'Application management',
      visible: canViewApps(),
    },
    {
      path: '/settings',
      name: 'Settings',
      icon: Settings,
      description: 'System settings',
      visible: isAdmin(), 
    },
  ];

  // Filter visible navigation items
  const visibleNavigationItems = navigationItems.filter(item => item.visible);

  // Render navigation item
  const renderNavItem = (item: typeof navigationItems[0]) => {
    const isActive =
      pathname === item.path || pathname.startsWith(item.path + "/");
    const Icon = item.icon;

    return (
      <Link
        key={item.path}
        to={item.path}
        className={cn(
          "flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors",
          isActive
            ? "bg-blue-50 text-blue-700"
            : "text-muted-foreground hover:bg-gray-50 hover:text-gray-900"
        )}
        onClick={() => {
          // Close mobile sidebar when navigating
          if (window.innerWidth < 1024) {
            onToggle();
          }
        }}
      >
        <Icon
          className={cn(
            "mr-3 h-5 w-5",
            isActive ? "text-blue-700" : "text-gray-400"
          )}
        />
        <div className="flex-1">
          <div>{item.name}</div>
          <div className="text-xs text-gray-500 mt-0.5">{item.description}</div>
        </div>
      </Link>
    );
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onToggle}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 transform transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:inset-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="px-4 py-2 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <img
                src="/assets/logo-icon.png"
                alt="VDI MOBIFONE"
                className="h-9 w-auto"
              />
              <div>
                <h1 className="text-[17px] font-bold text-gray-900">
                  VDI MOBIFONE
                </h1>
                <p className="text-xs text-gray-500">VDI Management System</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2 no-scrollbar overflow-y-auto">
            {visibleNavigationItems.map((item) => renderNavItem(item))}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-gray-200">
            <Button
              variant="ghost"
              className="w-full justify-start text-muted-foreground hover:text-gray-900 hover:bg-gray-50"
              onClick={handleLogout}
            >
              <LogOut className="mr-3 h-5 w-5" />
              Sign out
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

// Mobile menu button component
export function MobileMenuButton({ onClick }: { onClick: () => void }) {
  return (
    <Button variant="ghost" size="sm" className="lg:hidden" onClick={onClick}>
      <Menu className="h-5 w-5" />
      <span className="sr-only">Open sidebar</span>
    </Button>
  );
}
