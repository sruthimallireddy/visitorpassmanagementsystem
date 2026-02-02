import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';

// Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminDashboard from './pages/AdminDashboard';
import SecurityDashboard from './pages/SecurityDashboard';
import EmployeeDashboard from './pages/EmployeeDashboard';
import VisitorDashboard from './pages/VisitorDashboard';
import VisitorRegistration from './pages/VisitorRegistration';
import VisitorsList from './pages/VisitorsList';
import UsersList from './pages/UsersList';
import AppointmentsList from './pages/AppointmentsList';
import PassesList from './pages/PassesList';
import IssuePass from './pages/IssuePass';
import CheckLogsPage from './pages/CheckLogsPage';
import QRScannerPage from './pages/QRScannerPage';
import ReportsPage from './pages/ReportsPage';
import DashboardLayout from './layouts/DashboardLayout';

// Styles
import './styles/Auth.css';
import './styles/Lists.css';
import './styles/Dashboard.css';
import './styles/QRScanner.css';

/**
 * Protected Route Component
 */
const ProtectedRoute = ({ children, requiredRoles }) => {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRoles && !requiredRoles.includes(user?.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

/**
 * Get Dashboard Route based on user role
 */
const getDashboardRoute = (role) => {
  switch (role) {
    case 'admin':
      return '/dashboard/admin';
    case 'security':
      return '/dashboard/security';
    case 'employee':
      return '/dashboard/employee';
    case 'visitor':
      return '/dashboard/visitor';
    default:
      return '/login';
  }
};

/**
 * Main App Component
 */
function App() {
  const { isAuthenticated, user, initializeAuth } = useAuthStore();

  // Initialize auth from localStorage on app load
  useEffect(() => {
    initializeAuth?.();
  }, [initializeAuth]);

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected Routes with Dashboard Layout */}
        <Route
          element={
            isAuthenticated ? (
              <DashboardLayout />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        >
          {/* Root route - redirect to role-based dashboard */}
          <Route
            path="/"
            element={
              isAuthenticated ? (
                <Navigate to={getDashboardRoute(user?.role)} replace />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />

          {/* Admin Routes */}
          <Route
            path="/dashboard/admin"
            element={
              <ProtectedRoute requiredRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Security Routes */}
          <Route
            path="/dashboard/security"
            element={
              <ProtectedRoute requiredRoles={['security']}>
                <SecurityDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/qr-scanner"
            element={
              <ProtectedRoute requiredRoles={['security']}>
                <QRScannerPage />
              </ProtectedRoute>
            }
          />

          {/* Employee Routes */}
          <Route
            path="/dashboard/employee"
            element={
              <ProtectedRoute requiredRoles={['employee']}>
                <EmployeeDashboard />
              </ProtectedRoute>
            }
          />

          {/* Visitor Routes */}
          <Route
            path="/dashboard/visitor"
            element={
              <ProtectedRoute requiredRoles={['visitor']}>
                <VisitorDashboard />
              </ProtectedRoute>
            }
          />

          {/* Shared Routes */}
          <Route
            path="/visitors"
            element={
              <ProtectedRoute requiredRoles={['employee', 'admin']}>
                <VisitorsList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/users"
            element={
              <ProtectedRoute requiredRoles={['admin']}>
                <UsersList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/register-visitor"
            element={
              <ProtectedRoute requiredRoles={['employee', 'security', 'admin', 'visitor']}>
                <VisitorRegistration />
              </ProtectedRoute>
            }
          />
          <Route
            path="/visitor-registration"
            element={
              <ProtectedRoute requiredRoles={['employee', 'security', 'admin', 'visitor']}>
                <VisitorRegistration />
              </ProtectedRoute>
            }
          />
          <Route
            path="/issue-pass"
            element={
              <ProtectedRoute requiredRoles={['security', 'admin']}>
                <IssuePass />
              </ProtectedRoute>
            }
          />
          <Route
            path="/appointments"
            element={
              <ProtectedRoute requiredRoles={['employee', 'admin', 'security', 'visitor']}>
                <AppointmentsList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/passes"
            element={
              <ProtectedRoute requiredRoles={['security', 'admin', 'visitor']}>
                <PassesList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/check-logs"
            element={
              <ProtectedRoute requiredRoles={['security', 'admin']}>
                <CheckLogsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reports"
            element={
              <ProtectedRoute requiredRoles={['admin', 'security']}>
                <ReportsPage />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* 404 Route */}
        <Route
          path="*"
          element={
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              minHeight: '100vh',
              backgroundColor: '#f5f5f5'
            }}>
              <div style={{ textAlign: 'center' }}>
                <h1>404 - Page Not Found</h1>
                <p>Sorry, the page you're looking for doesn't exist.</p>
                <a href="/" style={{ color: '#667eea', textDecoration: 'none' }}>
                  Go back to home
                </a>
              </div>
            </div>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
