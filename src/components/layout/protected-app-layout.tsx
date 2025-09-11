import { ErrorBoundary } from "@/components/common/error-boundary";
import { useRequireAuth } from "@/hooks/useAuth";
import { LoaderCircle } from "lucide-react";
import React from "react";
import { Toaster } from "sonner";
import { Header } from "./header";
import { JobStatusMonitor } from "@/components/JobStatusMonitor";
import { Sidebar } from "./sidebar";

interface ProtectedAppLayoutProps {
  children: React.ReactNode;
}

export function ProtectedAppLayout({ children }: ProtectedAppLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const { isLoading, isAuthenticated } = useRequireAuth();

  // Show loading while checking authentication
  if (isLoading) {
    return <LayoutLoading />;
  }

  // Don't render layout if not authenticated (redirect is handled by hook)
  if (!isAuthenticated) {
    return <LayoutLoading />;
  }

  return (
    <ErrorBoundary>
      <div className="h-screen flex overflow-hidden bg-gray-50">
        {/* Sidebar with permissions */}
        <Sidebar
          isOpen={sidebarOpen}
          onToggle={() => setSidebarOpen(!sidebarOpen)}
        />

        {/* Main content area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <Header onMobileMenuToggle={() => setSidebarOpen(!sidebarOpen)} />

          {/* Page content */}
          <main className="flex-1 overflow-auto">
            <ErrorBoundary>
              <div className="p-4 lg:p-6">{children}</div>
            </ErrorBoundary>
          </main>
          {/* Global provision job monitor (persists across pages and refreshes) */}
          <div className="px-4 lg:px-6 pb-4">
            <JobStatusMonitor
              onJobCompleted={() => {
                // no-op here; individual pages can refresh their own lists
              }}
            />
          </div>
        </div>

        {/* Toast notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: "white",
              border: "1px solid #e5e7eb",
              color: "#374151",
            },
          }}
        />
      </div>
    </ErrorBoundary>
  );
}

// Loading component for when authentication is being checked
export function LayoutLoading() {
  return (
    <div className="h-screen flex items-center justify-center bg-gray-50">
      <LoaderCircle className="h-6 w-6 text-blue-600 animate-spin" />
      <span className="ml-2 text-sm text-muted-foreground">Loading...</span>
    </div>
  );
}
