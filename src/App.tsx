import React from "react";
import {
  BrowserRouter as Router,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";
import { Toaster } from "sonner";
import { LoginPage } from "./views/login/LoginPage";
import { DashboardPage } from "./views/DashboardPage";
import UsersPage from "./views/users/page";
import AddUserPage from "./views/users/add-user";
import EditUserPage from "./views/users/edit-user";
import RolesPage from "./views/roles/page";
import PermissionsPage from "./views/permissions/page";
import SettingsPage from "./views/settings/SettingsPage";
import { ProtectedAppLayout } from "./components/layout/protected-app-layout";
import { AuthRedirect } from "./components/auth/AuthRedirect";
import { RequireAnyPermissionRoute } from "./components/common/permission-route";
import { AccessDenied } from "./components/common/access-denied";
import "./index.css";
import ProjectsPage from "./views/projects/page";
import AddProjectPage from "./views/projects/add-project";
import EditProjectPage from "./views/projects/edit-project";
import ProjectMembersPage from "./views/projects/members";
import VirtualDesktopsPage from "./views/virtual-desktops/page";
import VDesktopsPage from "./views/vdesktops/page";
import VDesktopsDetailPage from "./views/vdesktops/detail";
import CreateVirtualDesktopPage from "./views/vdesktops/create";
import EditVirtualDesktopPage from "./views/virtual-desktops/edit-virtual-desktop";
import VirtualDesktopDetailPage from "./views/virtual-desktops/virtual-desktop-detail";
import AppsPage from "./views/apps/page";
import { AlertDialogProvider } from "./components/providers/alert-provider";

function App() {
  return (
    <Router>
      <div className="App">
        <AlertDialogProvider>
          <Routes>
            {/* Root route - redirects based on auth status */}
            <Route path="/" element={<AuthRedirect />} />

            {/* Auth routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/access-denied" element={<AccessDenied />} />

            {/* Protected routes - wrapped in ProtectedAppLayout */}
            <Route
              path="/*"
              element={
                <ProtectedAppLayout>
                  <Routes>
                    <Route 
                      path="/dashboard" 
                      element={
                        <RequireAnyPermissionRoute 
                          permissions={["view_dashboard", "get_dashboard"]}
                          redirectTo="/"
                        >
                          <DashboardPage />
                        </RequireAnyPermissionRoute>
                      } 
                    />
                    <Route path="/users" element={<UsersPage />} />
                    <Route path="/users/add" element={<AddUserPage />} />
                    <Route path="/users/:id/edit" element={<EditUserPage />} />
                    <Route path="/settings" element={<SettingsPage />} />
                    <Route path="/roles" element={<RolesPage />} />
                    <Route path="/permissions" element={<PermissionsPage />} />
                    <Route path="/projects" element={<ProjectsPage />} />
                    <Route path="/projects/add" element={<AddProjectPage />} />
                    <Route path="/projects/:id/edit" element={<EditProjectPage />} />
                    <Route path="/projects/:id/members" element={<ProjectMembersPage />} />
                    <Route
                      path="/virtual-desktops"
                      element={
                        <RequireAnyPermissionRoute
                          permissions={["get_virtualDesktop", "virtual", "vdi", "desktop"]}
                          redirectTo="/access-denied"
                        >
                          <VirtualDesktopsPage />
                        </RequireAnyPermissionRoute>
                      }
                    />
                    <Route
                      path="/vdesktops"
                      element={
                        <RequireAnyPermissionRoute
                          permissions={["get_virtualDesktop", "virtual", "vdi", "desktop"]}
                          redirectTo="/access-denied"
                        >
                          <VDesktopsPage />
                        </RequireAnyPermissionRoute>
                      }
                    />
                    <Route
                      path="/vdesktops/create"
                      element={
                        <RequireAnyPermissionRoute
                          permissions={["get_virtualDesktop", "virtual", "vdi", "desktop"]}
                          redirectTo="/access-denied"
                        >
                          <CreateVirtualDesktopPage />
                        </RequireAnyPermissionRoute>
                      }
                    />
                    <Route
                      path="/virtual-desktops/:id"
                      element={
                        <RequireAnyPermissionRoute
                          permissions={["get_virtualDesktop", "vdi_view", "desktop_view"]}
                          redirectTo="/access-denied"
                        >
                          <VirtualDesktopDetailPage />
                        </RequireAnyPermissionRoute>
                      }
                    />
                    <Route
                      path="/virtual-desktops/:id/edit"
                      element={
                        <RequireAnyPermissionRoute
                          permissions={["update_virtualDesktop", "vdi_edit", "desktop_edit"]}
                          redirectTo="/access-denied"
                        >
                          <EditVirtualDesktopPage />
                        </RequireAnyPermissionRoute>
                      }
                    />
                    <Route
                      path="/vdesktops/:id"
                      element={
                        <RequireAnyPermissionRoute
                          permissions={["get_virtualDesktop", "vdi_view", "desktop_view"]}
                          redirectTo="/access-denied"
                        >
                          <VDesktopsDetailPage />
                        </RequireAnyPermissionRoute>
                      }
                    />
                    <Route path="/apps" element={<AppsPage />} />
                    
                    {/* Catch all route for protected area */}
                    <Route path="*" element={<Navigate to="/dashboard" replace />} />
                  </Routes>
                </ProtectedAppLayout>
              }
            />

            {/* Catch all route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AlertDialogProvider>

        {/* Global toast notifications */}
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
    </Router>
  );
}

export default App;
