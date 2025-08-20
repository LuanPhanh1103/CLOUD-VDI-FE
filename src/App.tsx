import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { LoginPage } from './views/login/LoginPage';
import { DashboardPage } from './views/DashboardPage';
import UsersPage from './views/users/page';
import AddUserPage from './views/users/add-user';
import EditUserPage from './views/users/edit-user';
import SettingsPage from './views/settings/SettingsPage';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AuthRedirect } from './components/auth/AuthRedirect';
import './index.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          {/* Root route - redirects based on auth status */}
          <Route path="/" element={<AuthRedirect />} />

          {/* Auth routes */}
          <Route path="/login" element={<LoginPage />} />

          {/* Protected routes */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          } />

          <Route path="/users" element={
            <ProtectedRoute>
              <UsersPage />
            </ProtectedRoute>
          } />

          <Route path="/users/add" element={
            <ProtectedRoute>
              <AddUserPage />
            </ProtectedRoute>
          } />

          <Route path="/users/:id/edit" element={
            <ProtectedRoute>
              <EditUserPage />
            </ProtectedRoute>
          } />

          <Route path="/settings" element={
            <ProtectedRoute>
              <SettingsPage />
            </ProtectedRoute>
          } />

          {/* Catch all route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        {/* Global toast notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: 'white',
              border: '1px solid #e5e7eb',
              color: '#374151'
            }
          }}
        />
      </div>
    </Router>
  );
}

export default App;
