import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext';

interface AdminProtectedRouteProps {
    children: React.ReactNode;
}

const AdminProtectedRoute: React.FC<AdminProtectedRouteProps> = ({ 
    children 
}) => {
    const { user, loading, isAdmin, verificationPending, retryVerification } = useAdminAuth();
    const [retrying, setRetrying] = useState(false);
    const [timeoutReached, setTimeoutReached] = useState(false);
    const timeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        // Clear any existing timeout
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }

        // Only set timeout if loading and no user (initial load)
        if (loading && !user) {
            timeoutRef.current = setTimeout(() => {
                console.warn('[AdminProtectedRoute] Auth check timeout after 45s, redirecting to login');
                setTimeoutReached(true);
            }, 45000); // 45 second timeout to allow for retries

            return () => {
                if (timeoutRef.current) {
                    clearTimeout(timeoutRef.current);
                    timeoutRef.current = null;
                }
            };
        } else {
            // Loading completed, reset timeout flag
            setTimeoutReached(false);
        }
    }, [loading, user]);

    const handleRetry = async () => {
        setRetrying(true);
        try {
            await retryVerification();
        } catch (err) {
            console.error('[AdminProtectedRoute] Retry failed:', err);
        } finally {
            setTimeout(() => setRetrying(false), 3000);
        }
    };

    // Redirect on timeout (only if no user)
    if (timeoutReached && !user) {
        return <Navigate to="/admin/login" replace />;
    }

    // Redirect if not authenticated and not loading
    if (!user && !loading) {
        return <Navigate to="/admin/login" replace />;
    }
    
    // If authenticated but verification is pending (timeout), show retry message
    if (verificationPending) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
                <div className="text-center max-w-md p-8 bg-white rounded-lg shadow-lg">
                    <div className={`animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mx-auto mb-4 ${retrying ? '' : 'hidden'}`}></div>
                    {!retrying && (
                        <div className="h-12 w-12 mx-auto mb-4 flex items-center justify-center">
                            <svg className="w-12 h-12 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>
                    )}
                    <h2 className="text-xl font-semibold text-gray-800 mb-2">
                        {retrying ? 'Retrying Verification...' : 'Verification Pending'}
                    </h2>
                    <p className="text-gray-600 mb-6">
                        {retrying 
                            ? 'Please wait while we verify your admin access...'
                            : 'Admin role verification timed out. This might be due to network issues. Your session is preserved - you can retry verification.'
                        }
                    </p>
                    <div className="flex gap-3 justify-center">
                        <button
                            onClick={handleRetry}
                            disabled={retrying || loading}
                            className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            {retrying ? 'Retrying...' : 'Retry Verification'}
                        </button>
                        <button
                            onClick={() => window.location.reload()}
                            disabled={retrying}
                            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            Refresh Page
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Show loading state
    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Verifying admin access...</p>
                    {user && (
                        <p className="text-sm text-gray-500 mt-2">Your session is active, please wait...</p>
                    )}
                </div>
            </div>
        );
    }
    
    // If authenticated but definitively not admin, redirect to login
    if (!isAdmin) {
        return <Navigate to="/admin/login" replace />;
    }

    return <>{children}</>;
};

export default AdminProtectedRoute;
