import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Settings, Plus, Route } from 'lucide-react';
import './AdminDashboard.css';

const AdminDashboard: React.FC = () => {
    return (
        <div>
            <div className="admin-dashboard-wrapper">
                <div className="admin-dashboard-container">
                    <div className="admin-header">
                        <div>
                            <h1>Admin Dashboard</h1>
                            <p>Manage your content and website settings</p>
                        </div>
                    </div>

                    <div className="admin-cards-grid">
                        {/* Blog Management Card */}
                        <Link to="/admin/blog" className="admin-card">
                            <div className="admin-card-icon blog-icon-admin">
                                <BookOpen size={32} />
                            </div>
                            <div className="admin-card-content">
                                <h3>Blog Management</h3>
                                <p>Create, edit, and manage blog posts</p>
                            </div>
                            <div className="admin-card-action">
                                <Plus size={20} />
                            </div>
                        </Link>

                        {/* Itineraries Management Card */}
                        <Link to="/admin/itineraries" className="admin-card">
                            <div className="admin-card-icon itineraries-icon">
                                <Route size={32} />
                            </div>
                            <div className="admin-card-content">
                                <h3>Itineraries Management</h3>
                                <p>Create, edit, and manage cruises itineraries</p>
                            </div>
                            <div className="admin-card-action">
                                <Plus size={20} />
                            </div>
                        </Link>

                        {/* Settings Card - Placeholder */}
                        <div className="admin-card admin-card-disabled">
                            <div className="admin-card-icon settings-icon">
                                <Settings size={32} />
                            </div>
                            <div className="admin-card-content">
                                <h3>Settings</h3>
                                <p>Coming soon - Website settings and configuration</p>
                            </div>
                            <div className="admin-card-badge">Soon</div>
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="admin-quick-actions">
                        <h2>Quick Actions</h2>
                        <div className="quick-actions-list">
                            <Link to="/admin/blog/create" className="quick-action-btn">
                                <Plus size={18} />
                                Create New Blog Post
                            </Link>
                            <Link to="/admin/itineraries/create" className="quick-action-btn">
                                <Plus size={18} />
                                Create New Itinerary
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
