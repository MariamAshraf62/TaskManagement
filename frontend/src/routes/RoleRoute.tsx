import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/store/AuthContext';
import { Role } from '@/types';

export function RoleRoute({ allowedRoles }: { allowedRoles: Role[] }) {
  const { user } = useAuth();

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to="/forbidden" replace />;
  }

  return <Outlet />;
}
