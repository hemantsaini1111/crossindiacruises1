import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Settings, LogOut, Home, LayoutDashboard, Route, Users, Handshake, UserCircle, ClipboardList, Star, Link2 } from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';
import './AdminLayout.css';

interface AdminLayoutProps {
    children: React.ReactNode;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
    const location = useLocation();
    const { user, signOut, loading } = useAdminAuth();

    // Safety check - should not happen due to AdminProtectedRoute, but handle gracefully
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

    const handleSignOut = async () => {
        try {
            // signOut() handles navigation with hard reload
            await signOut();
        } catch (error) {
            console.error('[AdminLayout] Error signing out:', error);
            // Fallback navigation
            window.location.href = '/admin/login';
        }
    };

    const navItems = [
        {
            icon: LayoutDashboard,
            label: 'Platform Overview',
            path: '/admin',
            active: location.pathname === '/admin' || location.pathname === '/admin/'
        },
        {
            icon: BookOpen,
            label: 'Content Dashboard',
            path: '/admin/content',
            active: location.pathname.startsWith('/admin/content')
        },
        {
            icon: BookOpen,
            label: 'Blog Management',
            path: '/admin/blog',
            active: location.pathname.startsWith('/admin/blog')
        },
        {
            icon: Handshake,
            label: 'Collaborations',
            path: '/admin/collaborations',
            active: location.pathname.startsWith('/admin/collaborations'),
            disabled: false
        },
        {
            icon: ClipboardList,
            label: 'Booking (Paid)',
            path: '/admin/all-bookings',
            active:
                (location.pathname.startsWith('/admin/all-bookings') || location.pathname.startsWith('/admin/bookings/')) &&
                !location.pathname.startsWith('/admin/booking-enquiries'),
            disabled: false
        },
        {
            icon: ClipboardList,
            label: 'Booking (Enquiry)',
            path: '/admin/booking-enquiries',
            active: location.pathname.startsWith('/admin/booking-enquiries'),
            disabled: false
        },
        {
            icon: UserCircle,
            label: 'User Management',
            path: '/admin/users',
            active: location.pathname.startsWith('/admin/users'),
            disabled: false
        },
        {
            icon: Users,
            label: 'Operator Management',
            path: '/admin/operators',
            active: location.pathname.startsWith('/admin/operators'),
            disabled: false
        },
        {
            icon: Route,
            label: 'Itineraries',
            path: '/admin/itineraries',
            active: location.pathname.startsWith('/admin/itineraries'),
            disabled: false
        },
        {
            icon: Star,
            label: 'Ratings & Reviews',
            path: '/admin/reviews',
            active: location.pathname.startsWith('/admin/reviews'),
            disabled: false
        },
        {
            icon: Link2,
            label: 'Review Invitations',
            path: '/admin/review-invitations',
            active: location.pathname.startsWith('/admin/review-invitations'),
            disabled: false
        },
        {
            icon: Settings,
            label: 'Settings',
            path: '/admin/settings',
            active: location.pathname.startsWith('/admin/settings'),
            disabled: true
        }
    ];

    return (
        <div className="admin-layout">
            {/* Sidebar */}
            <aside className="admin-sidebar">
                <div className="admin-sidebar-header">
                    <Link to="/admin" className="admin-logo">
                        <h2>Admin Panel</h2>
                        <span className="admin-subtitle">Crossindia Cruises</span>
                    </Link>
                </div>

                <nav className="admin-nav">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        if (item.disabled) {
                            return (
                                <div key={item.path} className="admin-nav-item disabled">
                                    <Icon size={20} />
                                    <span>{item.label}</span>
                                    <span className="coming-soon-badge">Soon</span>
                                </div>
                            );
                        }
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`admin-nav-item ${item.active ? 'active' : ''}`}
                            >
                                <Icon size={20} />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                <div className="admin-sidebar-footer">
                    <Link to="/" className="admin-nav-item">
                        <Home size={20} />
                        <span>Back to Site</span>
                    </Link>
                    <button onClick={handleSignOut} className="admin-nav-item sign-out-btn">
                        <LogOut size={20} />
                        <span>Sign Out</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="admin-content">
                <div className="admin-content-header">
                    <div className="admin-user-info">
                        <span>Welcome back, <strong>{user?.email || 'Admin'}</strong></span>
                    </div>
                </div>
                <div className="admin-content-body">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default AdminLayout;
