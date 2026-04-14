import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const RoleRoute = ({ allowedRoles }) => {
    const { user } = useAuth();

    if (!user || !user.role) {
        return <Navigate to="/" replace />;
    }

    if (!allowedRoles.includes(user.role)) {
        // If user tries to access a route they aren't allowed, redirect to their specific dashboard
        return <Navigate to={`/dashboard/${user.role.toLowerCase()}`} replace />;
    }

    return <Outlet />;
};

export default RoleRoute;
