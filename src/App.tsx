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
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { AuthRedirect } from "./components/auth/AuthRedirect";
import "./index.css";
import ProjectsPage from "./views/projects/page";
import AddProjectPage from "./views/projects/add-project";
import EditProjectPage from "./views/projects/edit-project";
import VirtualDesktopsPage from "./views/virtual-desktops/page";
import EditVirtualDesktopPage from "./views/virtual-desktops/edit-virtual-desktop";
import VirtualDesktopDetailPage from "./views/virtual-desktops/virtual-desktop-detail";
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

            {/* Protected routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/users"
              element={
                <ProtectedRoute>
                  <UsersPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/users/add"
              element={
                <ProtectedRoute>
                  <AddUserPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/users/:id/edit"
              element={
                <ProtectedRoute>
                  <EditUserPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <SettingsPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/roles"
              element={
                <ProtectedRoute>
                  <RolesPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/permissions"
              element={
                <ProtectedRoute>
                  <PermissionsPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/projects"
              element={
                <ProtectedRoute>
                  <ProjectsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/projects/add"
              element={
                <ProtectedRoute>
                  <AddProjectPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/projects/:id/edit"
              element={
                <ProtectedRoute>
                  <EditProjectPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/virtual-desktops"
              element={
                <ProtectedRoute>
                  <VirtualDesktopsPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/virtual-desktops/:id"
              element={
                <ProtectedRoute>
                  <VirtualDesktopDetailPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/virtual-desktops/:id/edit"
              element={
                <ProtectedRoute>
                  <EditVirtualDesktopPage />
                </ProtectedRoute>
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
            duration: 4000,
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
