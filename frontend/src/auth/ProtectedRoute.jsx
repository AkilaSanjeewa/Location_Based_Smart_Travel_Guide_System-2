import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';

export default function ProtectedRoute() {
  const { status, isAuthenticated } = useAuth();

  if (status === 'checking') return <div style={{ padding: 24 }}>Checking session…</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Outlet />;
}

