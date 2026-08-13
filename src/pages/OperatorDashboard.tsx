
import React from 'react';
import { Link } from 'react-router-dom';
import { TopBar, Navbar, Footer } from '../components';
import {
    Ship,
    Calendar,
    Clock,
    MessageSquare,
    PlusCircle,
    Settings,
    List
} from 'lucide-react';
import './OperatorDashboard.css';

const OperatorDashboard: React.FC = () => {
    // Mock data for demonstration
    const stats = [
        { label: 'Active Itineraries', value: 4, icon: <Ship />, color: '#e3f2fd', iconColor: '#2196f3' },
        { label: 'Upcoming Bookings', value: 12, icon: <Calendar />, color: '#f1f8e9', iconColor: '#4caf50' },
        { label: 'Pending Enquiries', value: 3, icon: <MessageSquare />, color: '#fff3e0', iconColor: '#ff9800' },
    ];

    const todayTrips = [
        { id: 1, time: '10:00 AM', name: 'Ganges Heritage Run' },
        { id: 2, time: '04:30 PM', name: 'Sunset Serenade Cruise' },
    ];

    return (
        <div className="od-dashboard">
            <TopBar />
            <Navbar />

            <div className="od-container">
                <header className="od-header">
                    <div className="od-welcome">
                        <h1>Operator Dashboard</h1>
                        <p>Welcome back! Here's a quick look at your operations today.</p>
                    </div>
                </header>

                {/* Stats Highlights */}
                <div className="od-stats-grid">
                    {stats.map((stat, index) => (
                        <div key={index} className="od-stat-card">
                            <div className="od-stat-icon" style={{ backgroundColor: stat.color, color: stat.iconColor }}>
                                {stat.icon}
                            </div>
                            <div className="od-stat-info">
                                <h4>{stat.label}</h4>
                                <div className="od-stat-value">{stat.value}</div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="od-content-grid">
                    {/* Primary Actions */}
                    <div className="od-main-actions">
                        <h3 className="od-section-title">Quick Actions</h3>
                        <div className="od-actions-card">
                            <div className="od-action-buttons">
                                <Link to="/admin/itineraries/create" className="od-action-btn">
                                    <PlusCircle size={32} />
                                    <span>Add New Cruise</span>
                                </Link>
                                <Link to="/admin/itineraries" className="od-action-btn">
                                    <List size={32} />
                                    <span>Manage Cruises</span>
                                </Link>
                                <Link to="/my-bookings" className="od-action-btn">
                                    <Calendar size={32} />
                                    <span>View Bookings</span>
                                </Link>
                                <button className="od-action-btn">
                                    <Settings size={32} />
                                    <span>Settings</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Today's Schedule Sidebar */}
                    <div className="od-today-schedule">
                        <h3 className="od-section-title">Today's Trips</h3>
                        <div className="od-today-card">
                            {todayTrips.length > 0 ? (
                                todayTrips.map(trip => (
                                    <div key={trip.id} className="od-trip-item">
                                        <span className="od-trip-time">
                                            <Clock size={12} style={{ marginRight: '5px' }} />
                                            {trip.time}
                                        </span>
                                        <span className="od-trip-name">{trip.name}</span>
                                    </div>
                                ))
                            ) : (
                                <div className="od-no-trips">No trips scheduled for today.</div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <Footer />
        </div>
    );
};

export default OperatorDashboard;
