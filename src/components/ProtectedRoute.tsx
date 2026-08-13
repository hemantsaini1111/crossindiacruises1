import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
    children: React.ReactNode;
    requireAdmin?: boolean;
}

/**
 * Protected Route Component
 * Guards routes that require authentication (and optionally admin access)
 */
const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
    children, 
    requireAdmin = false 
}) => {
    const { user, loading, isAdmin } = useAuth();

    // Show loading state while checking auth
    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading...</p>
                </div>
            </div>
        );
    }

    // Redirect to admin login if not authenticated and admin route
    if (!user) {
        const redirectTo = requireAdmin ? '/admin/login' : '/login';
        return <Navigate to={redirectTo} replace />;
    }

    // Redirect if admin is required but user is not admin
    if (requireAdmin && !isAdmin) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h2>
                    <p className="text-gray-600 mb-4">You need administrator privileges to access this page.</p>
                    <a href="/" className="text-teal-600 hover:underline">Return to Home</a>
                </div>
            </div>
        );
    }

    return <>{children}</>;
};

export default ProtectedRoute;
