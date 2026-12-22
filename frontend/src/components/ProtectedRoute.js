import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ allowedRoles }) => {
    const { user, isLoading } = useAuth();

    // Wait until authentication check finishes
    if (isLoading) {
        return <p>Loading...</p>;
    }

    // Redirect unauthenticated users
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // Check user role
    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return <Navigate to="/unauthorized" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;