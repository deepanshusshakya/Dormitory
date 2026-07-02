import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user, loading, isAuthenticated } = useAuth();

    if (loading) {
        return (
            <div className="flex h-screen w-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-500 border-t-transparent"></div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        // If restaurant staff tries to go to admin views, send to restaurant
        if (user.role === 'restaurant_staff') {
            return <Navigate to="/restaurant" replace />;
        }
        // For others, send to dashboard or login
        return <Navigate to="/dashboard" replace />;
    }

    return children;
};

export default ProtectedRoute;
