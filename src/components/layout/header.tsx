import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Bell, Search, ChevronRight, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { MobileMenuButton } from './sidebar';
import { cn } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useRegionStore } from '@/stores/region-store';
import { GLOBAL_CONFIGS } from '@/configs/global-configs';

interface HeaderProps {
  onMobileMenuToggle: () => void;
}

// Breadcrumb configuration
const breadcrumbConfig: Record<string, { title: string; parent?: string }> = {
  '/dashboard': { title: 'Dashboard' },
  '/users': { title: 'Users' },
  '/users/add': { title: 'Add User', parent: '/users' },
  '/users/[id]': { title: 'User Details', parent: '/users' },
  '/users/[id]/edit': { title: 'Edit User', parent: '/users' },
  '/settings': { title: 'Settings' },
  '/settings/general': { title: 'General', parent: '/settings' },
  '/settings/security': { title: 'Security', parent: '/settings' },
  '/settings/notifications': { title: 'Notifications', parent: '/settings' }
};

function generateBreadcrumbs(pathname: string) {
  const segments = pathname.split('/').filter(Boolean);
  const breadcrumbs = [];

  // Always start with Dashboard if not on dashboard
  if (pathname !== '/dashboard') {
    breadcrumbs.push({
      title: 'Dashboard',
      href: '/dashboard',
      isActive: false
    });
  }

  // Build breadcrumbs based on path segments
  let currentPath = '';
  for (let i = 0; i < segments.length; i++) {
    currentPath += `/${segments[i]}`;
    const config = breadcrumbConfig[currentPath];
    
    if (config) {
      breadcrumbs.push({
        title: config.title,
        href: currentPath,
        isActive: i === segments.length - 1
      });
    } else {
      // Handle dynamic routes (like /users/123)
      const dynamicPath = currentPath.replace(/\/[^/]+$/, '/[id]');
      const dynamicConfig = breadcrumbConfig[dynamicPath];
      
      if (dynamicConfig) {
        breadcrumbs.push({
          title: dynamicConfig.title,
          href: currentPath,
          isActive: i === segments.length - 1
        });
      }
    }
  }

  return breadcrumbs;
}

export function Header({ onMobileMenuToggle }: HeaderProps) {
  const location = useLocation();
  const pathname = location.pathname;
  const breadcrumbs = generateBreadcrumbs(pathname);

  // Get page title from breadcrumbs
  const pageTitle = breadcrumbs.length > 0 
    ? breadcrumbs[breadcrumbs.length - 1].title 
    : 'Dashboard';

  const { currentRegion, setRegion } = useRegionStore();
  const regions = GLOBAL_CONFIGS.REGIONS;

  return (
    <header className="bg-white border-b border-gray-200 px-4 py-3 lg:px-6">
      <div className="flex items-center justify-between">
        {/* Left side - Mobile menu + Breadcrumbs */}
        <div className="flex items-center space-x-4">
          <MobileMenuButton onClick={onMobileMenuToggle} />
          
          {/* Breadcrumbs */}
          <nav className="hidden sm:flex items-center space-x-2 text-sm">
            {breadcrumbs.map((crumb, index) => (
              <React.Fragment key={crumb.href}>
                {index > 0 && (
                  <ChevronRight className="h-4 w-4 text-gray-400" />
                )}
                <span
                  className={cn(
                    crumb.isActive
                      ? "text-gray-900 font-medium"
                      : "text-gray-500 hover:text-gray-700"
                  )}
                >
                  {crumb.title}
                </span>
              </React.Fragment>
            ))}
          </nav>

          {/* Page title for mobile */}
          <h1 className="text-lg font-semibold text-gray-900 sm:hidden">
            {pageTitle}
          </h1>
        </div>

        {/* Right side - Region + Search + Notifications */}
        <div className="flex items-center space-x-4">
          {/* Region selector */}
          <div className="hidden md:block">
            <Select value={currentRegion} onValueChange={setRegion}>
              <SelectTrigger size="sm" className="w-[180px]">
                <SelectValue aria-label="Region" placeholder="Select region" />
              </SelectTrigger>
              <SelectContent>
                {regions.map((r) => (
                  <SelectItem key={r} value={r}>{r}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {/* Search */}
          <div className="hidden md:block relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              type="search"
              placeholder="Search..."
              className="pl-10 w-64"
            />
          </div>

          {/* Notifications */}
          <Button variant="ghost" size="sm" className="relative">
            <Bell className="h-5 w-5" />
            <Badge 
              variant="destructive" 
              className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs"
            >
              3
            </Badge>
            <span className="sr-only">Notifications</span>
          </Button>

          {/* Settings */}
          <Button variant="ghost" size="sm" asChild>
            <Link to="/settings">
              <Settings className="h-5 w-5" />
              <span className="sr-only">Settings</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* Mobile search */}
      <div className="mt-3 md:hidden">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            type="search"
            placeholder="Search..."
            className="pl-10 w-full"
          />
        </div>
      </div>
    </header>
  );
}
