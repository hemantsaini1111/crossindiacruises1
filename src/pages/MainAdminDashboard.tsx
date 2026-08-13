import React, { useEffect, useState } from 'react';
import { supabaseAdmin as supabase } from '../lib/supabaseAdmin';
import { motion } from 'framer-motion';
import {
    Users,
    Ship,
    Ticket,
    ShieldCheck,
    ChevronRight,
    Search,
    Filter,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { bookingService } from '../services/bookingService';
import type { Booking } from '../types/booking';
import './MainAdminDashboard.css';

const MainAdminDashboard: React.FC = () => {
    const [userCount, setUserCount] = useState<string>('...');
    const [bookingCount, setBookingCount] = useState<string>('...');
    const [itineraryCount, setItineraryCount] = useState<string>('...');
    const [recentBookings, setRecentBookings] = useState<Booking[]>([]);

    useEffect(() => {
        const fetchStats = async () => {
            // Fetch Users Count
            const { count: users } = await supabase
                .from('profiles')
                .select('*', { count: 'exact', head: true });
            if (users !== null) setUserCount(users.toLocaleString());

            // Fetch Bookings Count
            const { count: bookings } = await supabase
                .from('bookings')
                .select('*', { count: 'exact', head: true });
            if (bookings !== null) setBookingCount(bookings.toLocaleString());

            // Fetch Itineraries Count
            const { count: itineraries } = await supabase
                .from('itineraries')
                .select('*', { count: 'exact', head: true });
            if (itineraries !== null) setItineraryCount(itineraries.toLocaleString());

            // Fetch Recent Bookings (Last 24h)
            const { data, error } = await bookingService.getRecentBookings(24, supabase);
            if (!error && data) {
                setRecentBookings(data);
            }
        };

        fetchStats();
    }, []);

    // Mock Data for the Platform Overview
    const stats = [
        {
            label: 'Total Users',
            value: userCount,
            userLink: '/admin/users',
            icon: Users,
            color: '#3b82f6',
            bg: 'rgba(59, 130, 246, 0.1)'
        },
        {
            label: 'Onboarded Operators',
            value: '48',
            icon: ShieldCheck,
            color: '#10b981',
            bg: 'rgba(16, 185, 129, 0.1)'
        },
        {
            label: 'Active Itineraries',
            value: itineraryCount,
            link: '/admin/itineraries',
            icon: Ship,
            color: '#8b5cf6',
            bg: 'rgba(139, 92, 246, 0.1)'
        },
        {
            label: 'Total Bookings',
            value: bookingCount,
            link: '/admin/all-bookings',
            icon: Ticket,
            color: '#f59e0b',
            bg: 'rgba(245, 158, 11, 0.1)'
        },
    ];

    return (
        <div className="main-admin-dashboard">
            <header className="mad-header">
                <div className="mad-title-area">
                    <h1>Platform Overview</h1>
                    <p>Real-time performance and management hub for Crossindia Cruises</p>
                </div>
                <div className="mad-actions">
                    <button className="mad-filter-btn" title="Filter Data">
                        <Filter size={18} />
                        <span>Filter</span>
                    </button>
                    <div className="mad-search">
                        <Search size={18} />
                        <input type="text" placeholder="Search platform..." />
                    </div>
                </div>
            </header>

            {/* Stats Grid */}
            <div className="mad-stats-grid">
                {stats.map((stat, index) => {
                    // Check for either link or userLink (custom property I just added implicitly in map)
                    // Actually, let's just inspect the stats array above.
                    // I see I added userLink to only one item, but the rendering uses `stat.link`. 
                    // Let's stick to `link` property for consistency.
                    const link = stat.link || (stat as any).userLink;

                    const content = (
                        <>
                            <div className="mad-stat-header">
                                <div className="mad-stat-icon" style={{ backgroundColor: stat.bg, color: stat.color }}>
                                    <stat.icon size={24} />
                                </div>
                            </div>
                            <div className="mad-stat-body">
                                <div className="mad-stat-value">{stat.value}</div>
                                <div className="mad-stat-label">{stat.label}</div>
                            </div>
                        </>
                    );

                    return (
                        <motion.div
                            key={index}
                            className={`mad-stat-card ${link ? 'clickable' : ''}`}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                        >
                            {link ? (
                                <Link to={link} style={{ textDecoration: 'none', color: 'inherit', display: 'block', height: '100%' }}>
                                    {content}
                                </Link>
                            ) : (
                                content
                            )}
                        </motion.div>
                    );
                })}
            </div>

            {/* Quick Navigation Buttons */}
            <div className="mad-quick-nav">
                <Link to="/admin/users" className="mad-nav-card shadow-blue">
                    <Users size={24} />
                    <span>Manage Users</span>
                </Link>
                <Link to="/admin/itineraries" className="mad-nav-card shadow-purple">
                    <Ship size={24} />
                    <span>Manage Itineraries</span>
                </Link>
                <Link to="/admin/all-bookings" className="mad-nav-card shadow-amber">
                    <Ticket size={24} />
                    <span>Booking (Paid)</span>
                </Link>
            </div>

            <div className="mad-main-grid">
                {/* Recent Bookings Section */}
                <section className="mad-section mad-bookings">
                    <div className="mad-section-header">
                        <h2>Recent Bookings (Last 24h)</h2>
                        <Link to="/admin/all-bookings" className="mad-view-all">View All <ChevronRight size={14} /></Link>
                    </div>
                    <div className="mad-table-container">
                        {recentBookings.length === 0 ? (
                            <div style={{ padding: '32px', textAlign: 'center', color: '#64748b' }}>
                                No bookings found in the last 24 hours.
                            </div>
                        ) : (
                            <table className="mad-table">
                                <thead>
                                    <tr>
                                        <th>Booking Ref</th>
                                        <th>User</th>
                                        <th>Cruise</th>
                                        <th>Amount</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentBookings.map((booking) => (
                                        <tr key={booking.id}>
                                            <td className="mad-id">
                                                <Link to={`/booking/${booking.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                                                    #{booking.bookingReference?.substring(0, 8) || booking.id.substring(0, 8)}
                                                </Link>
                                            </td>
                                            <td>
                                                <div style={{ fontWeight: 500 }}>{booking.customerName}</div>
                                                <div style={{ fontSize: '12px', color: '#64748b' }}>{booking.customerEmail}</div>
                                            </td>
                                            <td>{booking.itineraryName}</td>
                                            <td className="mad-price">
                                                {booking.currency} {booking.totalAmount.toLocaleString('en-IN')}
                                            </td>
                                            <td>
                                                <span className={`mad-status status-${booking.bookingStatus.toLowerCase()}`}>
                                                    {booking.bookingStatus}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </section>

            </div>


        </div>
    );
};

export default MainAdminDashboard;
