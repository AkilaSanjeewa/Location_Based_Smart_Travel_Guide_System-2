import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';

export default function AdminRoute() {
  const { status, user, isAuthenticated } = useAuth();
  if (status === 'checking') return (
    <div className="flex items-center justify-center min-h-screen bg-slate-950">
      <div className="text-slate-400 text-sm animate-pulse">Verifying admin access…</div>
    </div>
  );
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role !== 'admin') return (
    <div className="flex items-center justify-center min-h-[60vh] flex-col gap-4">
      <div className="text-5xl">🚫</div>
      <h2 className="text-xl font-bold text-white">Admin Access Required</h2>
      <p className="text-slate-400 text-sm">Your account does not have admin privileges.</p>
    </div>
  );
  return <Outlet />;
}
