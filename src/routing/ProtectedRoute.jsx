import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export default function ProtectedRoute({ permission, permissions }) {
  const { isAuthenticated, loading, hasPermission } = useAuth();

  if (loading) {
    return <div>Cargando...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const requiredPermissions = permissions ?? (permission ? [permission] : []);

  if (
    requiredPermissions.length > 0 &&
    !requiredPermissions.some((item) => hasPermission(item))
  ) {
    return <Navigate to="/acceso-denegado" replace />;
  }

  return <Outlet />;
}
