import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

import Dashboard from './pages/Dashboard';
import Complaints from './pages/Complaints';
import Login from './pages/Login';
import Register from './pages/Register';

const Analytics = React.lazy(() => import('./pages/Analytics.jsx'));
const Users = React.lazy(() => import('./pages/Users.jsx'));
const Settings = React.lazy(() => import('./pages/Settings.jsx'));
const AdminPanel = React.lazy(() => import('./pages/AdminPanel.jsx'));

const Spinner = () => (
  <div className="flex items-center justify-center h-full mt-20">
    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-400" />
  </div>
);

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            {/* User Routes */}
            <Route index element={<Dashboard />} />
            <Route path="complaints" element={<Complaints />} />

            {/* Admin Only Routes */}
            <Route path="admin" element={
              <ProtectedRoute requireAdmin>
                <React.Suspense fallback={<Spinner />}>
                  <AdminPanel />
                </React.Suspense>
              </ProtectedRoute>
            } />
            <Route path="analytics" element={
              <ProtectedRoute requireAdmin>
                <React.Suspense fallback={<Spinner />}>
                  <Analytics />
                </React.Suspense>
              </ProtectedRoute>
            } />
            <Route path="users" element={
              <ProtectedRoute requireAdmin>
                <React.Suspense fallback={<Spinner />}>
                  <Users />
                </React.Suspense>
              </ProtectedRoute>
            } />
            <Route path="settings" element={
              <ProtectedRoute requireAdmin>
                <React.Suspense fallback={<Spinner />}>
                  <Settings />
                </React.Suspense>
              </ProtectedRoute>
            } />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
