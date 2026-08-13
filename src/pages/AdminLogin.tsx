import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabaseAdmin } from '../lib/supabaseAdmin';
import { useAdminAuth } from '../context/AdminAuthContext';
import { motion } from 'framer-motion';
import { Mail, Lock, Loader2, Shield, ArrowRight, Home } from 'lucide-react';
import { Link } from 'react-router-dom';
import '../styles/auth.css';
import './AdminLogin.css';

export default function AdminLogin() {
    const navigate = useNavigate();
    const { user, isAdmin, loading: authLoading } = useAdminAuth();
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const loginAttemptRef = useRef(false); // Prevent duplicate login attempts

    // Redirect if already logged in
    useEffect(() => {
        if (!authLoading && user && isAdmin) {
            console.log('[AdminLogin] User verified as admin, redirecting...');
            loginAttemptRef.current = false; // Reset login attempt flag
            setLoading(false); // Ensure loading is reset
            navigate('/admin', { replace: true });
        } else if (!authLoading && !user) {
            // Reset login attempt if user is not logged in
            loginAttemptRef.current = false;
        }
    }, [user, isAdmin, authLoading, navigate]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        
        // Prevent duplicate login attempts
        if (loginAttemptRef.current || loading) {
            console.log('[AdminLogin] Login already in progress, ignoring duplicate request');
            return;
        }
        
        loginAttemptRef.current = true;
        setLoading(true);
        setError(null);

        try {
            console.log('[AdminLogin] Starting login process...');
            // Sign in - let the auth context handle verification
            const { data, error: signInError } = await supabaseAdmin.auth.signInWithPassword({
                email,
                password,
            });

            if (signInError) {
                throw signInError;
            }

            if (!data.user) {
                throw new Error('Login failed');
            }

            console.log('[AdminLogin] Login successful, waiting for admin verification...');
            // Wait for auth context to update (it will verify admin role)
            // Don't navigate immediately - let useEffect handle it
            setLoading(false);

        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Login failed';
            setError(message);
            setLoading(false);
            loginAttemptRef.current = false; // Reset on error
        }
    };

    if (authLoading) {
        return (
            <div className="admin-login-container">
                <div className="flex items-center justify-center min-h-screen">
                    <Loader2 className="animate-spin" size={32} />
                </div>
            </div>
        );
    }

    return (
        <div className="admin-login-container">
            <div className="admin-login-bg">
                <div className="admin-login-pattern"></div>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="admin-login-card-wrapper"
            >
                <div className="admin-login-card">
                    <div className="admin-login-header">
                        <div className="admin-logo-icon">
                            <Shield size={40} />
                        </div>
                        <h1 className="admin-login-title">Admin Portal</h1>
                        <p className="admin-login-subtitle">
                            Crossindia Cruises Management
                        </p>
                    </div>

                    <form className="admin-login-form" onSubmit={handleLogin}>
                        <div className="admin-form-group">
                            <label className="admin-input-label">
                                <Mail size={16} />
                                Email Address
                            </label>
                            <input
                                type="email"
                                required
                                className="admin-form-input"
                                placeholder="admin@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                disabled={loading}
                            />
                        </div>

                        <div className="admin-form-group">
                            <label className="admin-input-label">
                                <Lock size={16} />
                                Password
                            </label>
                            <input
                                type="password"
                                required
                                autoComplete="current-password"
                                className="admin-form-input"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                disabled={loading}
                            />
                        </div>

                        {error && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                className="admin-error-message"
                            >
                                {error}
                            </motion.div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="admin-login-button"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="spinner" size={18} />
                                    Signing In...
                                </>
                            ) : (
                                <>
                                    Sign In to Admin
                                    <ArrowRight size={18} />
                                </>
                            )}
                        </button>

                        <div className="admin-login-footer">
                            <Link to="/" className="admin-back-link">
                                <Home size={16} />
                                Back to Website
                            </Link>
                        </div>
                    </form>
                </div>
            </motion.div>
        </div>
    );
}
