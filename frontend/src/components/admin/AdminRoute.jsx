import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';

export default function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin, loading, logout } = useAuth();
  const location = useLocation();
  const [verifying, setVerifying] = useState(true);
  const [verifiedStatus, setVerifiedStatus] = useState('pending'); // 'pending' | 'authorized' | 'unauthenticated' | 'forbidden'

  useEffect(() => {
    let active = true;

    if (loading) {
      return undefined;
    }

    if (!isAuthenticated) {
      setVerifiedStatus('unauthenticated');
      setVerifying(false);
      return undefined;
    }

    if (!isAdmin) {
      setVerifiedStatus('forbidden');
      setVerifying(false);
      return undefined;
    }

    setVerifying(true);
    authService
      .verifyAdminSession()
      .then(() => {
        if (!active) return;
        setVerifiedStatus('authorized');
        setVerifying(false);
      })
      .catch(async (err) => {
        if (!active) return;
        if (err?.status === 403) {
          setVerifiedStatus('forbidden');
        } else {
          await logout();
          setVerifiedStatus('unauthenticated');
        }
        setVerifying(false);
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated, isAdmin, loading, location.pathname, logout]);

  if (loading || verifying) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] text-[#1B4332]">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (verifiedStatus === 'unauthenticated') {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  if (verifiedStatus === 'forbidden') {
    return <Navigate to="/" replace />;
  }

  return children;
}
