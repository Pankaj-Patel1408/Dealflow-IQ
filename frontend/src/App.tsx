import React, { ReactNode } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/layout/Layout';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import Leads from '@/pages/Leads';
import LeadDetail from '@/pages/LeadDetail';
import Pipeline from '@/pages/Pipeline';
import Developers from '@/pages/Developers';
import MyProfile from '@/pages/MyProfile';

function SalesRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex h-screen items-center justify-center text-text-muted">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'sales') return <Navigate to="/profile" replace />;
  return <>{children}</>;
}

function DeveloperRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex h-screen items-center justify-center text-text-muted">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'developer') return <Navigate to="/" replace />;
  return <>{children}</>;
}

function AuthRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex h-screen items-center justify-center text-text-muted">Loading…</div>;
  if (user) return <Navigate to={user.role === 'sales' ? '/' : '/profile'} replace />;
  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<AuthRoute><Login /></AuthRoute>} />
      <Route element={<Layout />}>
        <Route path="/" element={<SalesRoute><Dashboard /></SalesRoute>} />
        <Route path="/leads" element={<SalesRoute><Leads /></SalesRoute>} />
        <Route path="/leads/:id" element={<SalesRoute><LeadDetail /></SalesRoute>} />
        <Route path="/pipeline" element={<SalesRoute><Pipeline /></SalesRoute>} />
        <Route path="/developers" element={<SalesRoute><Developers /></SalesRoute>} />
        <Route path="/profile" element={<DeveloperRoute><MyProfile /></DeveloperRoute>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster position="top-right" richColors />
      </BrowserRouter>
    </AuthProvider>
  );
}
