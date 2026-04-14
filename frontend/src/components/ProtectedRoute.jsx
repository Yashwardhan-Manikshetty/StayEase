import { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const ProtectedRoute = ({ allowedRole }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <div className="p-8 text-center text-gray-500">Loading auth state...</div>;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    // Basic fallback if wrong role
    return <Navigate to={`/${user.role.toLowerCase()}/dashboard`} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
