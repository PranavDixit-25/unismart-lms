import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const RoleRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return <Navigate to="/admin/login" replace />;

  if (!allowedRoles.includes(user.role)) {
    const redirect = user.role === 'super_admin' ? '/admin/dashboard' : '/faculty/dashboard';
    return <Navigate to={redirect} replace />;
  }

  return children;
};

export default RoleRoute;
