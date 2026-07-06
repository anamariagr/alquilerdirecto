import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from './stores/authStore';

import Layout from './components/layout/Layout';
import DashboardLayout from './components/layout/DashboardLayout';
import AdminLayout from './components/layout/AdminLayout';
import HomePage from './pages/public/HomePage';
import PropertiesListPage from './pages/public/PropertiesListPage';
import PropertyDetailPage from './pages/public/PropertyDetailPage';
import AreasPage from './pages/public/AreasPage';
import BlogPage from './pages/public/BlogPage';
import BlogPostPage from './pages/public/BlogPostPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import OnboardingPage from './pages/auth/OnboardingPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import MyPropertiesPage from './pages/dashboard/MyPropertiesPage';
import CreatePropertyPage from './pages/dashboard/CreatePropertyPage';
import FavoritesPage from './pages/dashboard/FavoritesPage';
import SettingsPage from './pages/dashboard/SettingsPage';
import MessagesPage from './pages/messages/MessagesPage';
import AdminPropertiesView from './pages/admin/AdminPropertiesView';
import AdminCreatePropertyPage from './pages/admin/AdminCreatePropertyPage';
import AdminUsersView from './pages/admin/AdminUsersView';
import AdminBlogView from './pages/admin/AdminBlogView';
import AdminBlogEditPage from './pages/admin/AdminBlogEditPage';
import AdminHomepageEditorPage from './pages/admin/AdminHomepageEditorPage';

import './index.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: 1,
    },
  },
});

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? children : <Navigate to="/login" />;
}

function AdminRoute({ children }) {
  const { isAuthenticated, canModerate } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" />;
  if (!canModerate()) return <Navigate to="/dashboard" />;
  return children;
}

function App() {
  const checkAuth = useAuthStore((state) => state.checkAuth);

  // Refresh the authenticated user (roles, status, etc.) on app load so the
  // cached localStorage user never goes stale after a role change.
  useEffect(() => {
    if (localStorage.getItem('auth_token')) {
      checkAuth();
    }
  }, [checkAuth]);

  return (
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || ''}>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="propiedades" element={<PropertiesListPage />} />
            <Route path="barrios" element={<AreasPage />} />
            <Route path="blog" element={<BlogPage />} />
            <Route path="blog/:slug" element={<BlogPostPage />} />
            <Route
              path="propiedades/:id"
              element={
                <ProtectedRoute>
                  <PropertyDetailPage />
                </ProtectedRoute>
              }
            />
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
            <Route path="forgot-password" element={<ForgotPasswordPage />} />
            <Route path="reset-password/:token" element={<ResetPasswordPage />} />
            <Route
              path="onboarding"
              element={
                <ProtectedRoute>
                  <OnboardingPage />
                </ProtectedRoute>
              }
            />
          </Route>

          {/* Dashboard Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardPage />} />
            <Route path="properties" element={<MyPropertiesPage />} />
            <Route path="properties/new" element={<CreatePropertyPage />} />
            <Route path="favorites" element={<FavoritesPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="messages" element={<MessagesPage />} />
          </Route>

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminLayout />
              </AdminRoute>
            }
          >
            <Route index element={<AdminPropertiesView />} />
            <Route path="properties/new" element={<AdminCreatePropertyPage />} />
            <Route path="users" element={<AdminUsersView />} />
            <Route path="blog" element={<AdminBlogView />} />
            <Route path="blog/:id/edit" element={<AdminBlogEditPage />} />
            <Route path="homepage" element={<AdminHomepageEditorPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#0A0A0A',
            color: '#FAFAFA',
          },
        }}
      />
    </QueryClientProvider>
    </GoogleOAuthProvider>
  );
}

export default App;
