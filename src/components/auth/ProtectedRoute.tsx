import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useTaskFlowStore } from '../../store/useTaskFlowStore';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const initialized = useTaskFlowStore((s) => s.initialized);
  const isAuthenticated = useTaskFlowStore((s) => s.isAuthenticated);
  const currentAccount = useTaskFlowStore((s) => s.currentAccount);
  const location = useLocation();

  if (!initialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F9FB] dark:bg-[#0B0B0F]">
        <div className="w-7 h-7 rounded-full border-2 border-[#8B5CF6] border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated || !currentAccount) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}
