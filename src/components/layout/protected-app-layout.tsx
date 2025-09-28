import { ErrorBoundary } from "@/components/common/error-boundary";
import { useRequireAuth } from "@/hooks/useAuth";
import { LoaderCircle } from "lucide-react";
import React from "react";
import { Toaster } from "sonner";
import { Header } from "./header";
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
        <Sidebar
          isOpen={sidebarOpen}
          onToggle={() => setSidebarOpen(!sidebarOpen)}
        />

        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <Header onMobileMenuToggle={() => setSidebarOpen(!sidebarOpen)} />

          <main className="flex-1 overflow-auto">
            <ErrorBoundary>
              <div className="p-4 lg:p-6">{children}</div>
            </ErrorBoundary>
          </main>

          <footer className="bg-white border-t border-gray-200 px-4 lg:px-6 py-3">
            <div className="flex items-center justify-center space-x-3">
              <img src="/assets/logo.jpg" alt="MobiFone" className="h-5 w-auto" />
              <span className="text-gray-400">|</span>
              <p className="text-xs text-gray-500">
                © 2025 MobiFone. All rights reserved.
              </p>
            </div>
          </footer>
        </div>

        {/* Toast notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 6000,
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
