import { Navigate, Outlet } from 'react-router';
import { useSelector } from 'react-redux';

export default function ProtectedRoute() {
  const isAuth = useSelector((state) => state.auth.isAuth);

  return isAuth ? <Outlet /> : <Navigate to="/login" replace />;
}
