import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@contexts/ThemeContext';
import { AuthProvider } from '@contexts/AuthContext';
import { NotificationProvider } from '@contexts/NotificationContext';

// Import all pages
import ComponentDemo from './pages/ComponentDemo';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import LegalPage from './pages/LegalPage';
import ForgotPasswordPage, { ResetPasswordPage, VerifyEmailPage } from './pages/ForgotPasswordPage';
import AdminPage from './pages/AdminPage';
import BillingPage from './pages/BillingPage';
import AppearancePage from './pages/AppearancePage';

// Import Navigation and NotificationDisplay components
import { Navigation, NotificationDisplay, RouteAccessControl } from '@components/Components';
import AppNotifications from '@components/AppNotifications';

// Main App Router
function AppRouter() {
  return (
    <>
      <Routes>
        {/* Authentication routes */}
        <Route path="/terms" element={<LegalPage which="terms" />} />
        <Route path="/privacy" element={<LegalPage which="privacy" />} />
        <Route path="/login" element={
          <RouteAccessControl path="/login">
            <LoginPage />
          </RouteAccessControl>
        } />
        <Route path="/signup" element={
          <RouteAccessControl path="/signup">
            <SignupPage />
          </RouteAccessControl>
        } />
        <Route path="/forgot-password" element={
          <RouteAccessControl path="/forgot-password">
            <ForgotPasswordPage />
          </RouteAccessControl>
        } />
        <Route path="/reset-password/:token" element={
          <RouteAccessControl path="/reset-password">
            <ResetPasswordPage />
          </RouteAccessControl>
        } />
        <Route path="/verify-email/:token" element={
          <RouteAccessControl path="/verify-email">
            <VerifyEmailPage />
          </RouteAccessControl>
        } />

        {/* Application routes - access control handled by RouteAccessControl */}
        <Route path="/" element={
          <RouteAccessControl path="/">
            <HomePage />
          </RouteAccessControl>
        } />
        <Route path="/components" element={
          <RouteAccessControl path="/components">
            <ComponentDemo />
          </RouteAccessControl>
        } />
        <Route path="/appearance" element={
          <RouteAccessControl path="/appearance">
            <AppearancePage />
          </RouteAccessControl>
        } />
        <Route path="/billing" element={
          <RouteAccessControl path="/billing">
            <BillingPage />
          </RouteAccessControl>
        } />
        <Route path="/admin" element={
          <RouteAccessControl path="/admin">
            <AdminPage />
          </RouteAccessControl>
        } />

        {/* Fallback redirects */}
        <Route path="/dashboard" element={<Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      
      {/* Global Navigation FAB */}
      <Navigation 
        position="top-right"
        draggable={true}
        size="md"
      />
      
      {/* Global Notification Display */}
      <NotificationDisplay position="top-right" />
      <AppNotifications />
    </>
  );
}

function App() {
  return (
    <Router>
      <ThemeProvider> {/* Global theme provider - manages app-wide theme */}
        <NotificationProvider>
          <AuthProvider>
            <AppRouter />
          </AuthProvider>
        </NotificationProvider>
      </ThemeProvider>
    </Router>
  );
}

export default App;
