import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Search,
    Filter,
    MoreVertical,
    CheckCircle,
    XCircle,
    AlertCircle,
    Ship,
    Calendar,
    Mail,
    MapPin
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './OperatorManagement.css';

interface Operator {
    id: string;
    name: string;
    businessName: string;
    email: string;
    region: string;
    cruiseCount: number;
    status: 'Pending' | 'Approved' | 'Suspended';
    dateJoined: string;
}

const OperatorManagement: React.FC = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [selectedOperator, setSelectedOperator] = useState<string | null>(null);

    // Mock Data
    const [operators, setOperators] = useState<Operator[]>([
        { id: 'OP001', name: 'Raj Kumar', businessName: 'Ganges Voyages', email: 'raj@gangesvoyages.com', region: 'Kolkata, WB', cruiseCount: 12, status: 'Approved', dateJoined: '2023-05-15' },
        { id: 'OP002', name: 'Amit Shah', businessName: 'River Wave Cruises', email: 'contact@riverwave.in', region: 'Varanasi, UP', cruiseCount: 5, status: 'Pending', dateJoined: '2023-10-10' },
        { id: 'OP003', name: 'Priya Das', businessName: 'Sundarban Explorer', email: 'priya@sundarban.com', region: 'Gosaba, WB', cruiseCount: 8, status: 'Approved', dateJoined: '2023-06-20' },
        { id: 'OP004', name: 'Sanjay Negi', businessName: 'Himalayan Waters', email: 'sanjay@himalayan.co', region: 'Rishikesh, UK', cruiseCount: 3, status: 'Suspended', dateJoined: '2023-03-05' },
        { id: 'OP005', name: 'Vikram Singh', businessName: 'Royal Bengal Sails', email: 'vikram@bengalsails.com', region: 'Kolkata, WB', cruiseCount: 15, status: 'Approved', dateJoined: '2023-01-12' },
        { id: 'OP006', name: 'Deepika Rao', businessName: 'Blue Horizon Tours', email: 'deepika@bluehorizon.in', region: 'Mumbai, MH', cruiseCount: 0, status: 'Pending', dateJoined: '2023-10-24' },
    ]);

    const handleStatusUpdate = (id: string, newStatus: 'Approved' | 'Suspended' | 'Pending') => {
        setOperators(operators.map(op => op.id === id ? { ...op, status: newStatus } : op));
        setSelectedOperator(null);
    };

    const filteredOperators = operators.filter(op => {
        const matchesSearch = op.businessName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            op.email.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === 'All' || op.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    return (
        <div className="operator-management">
            <header className="om-header">
                <div className="om-title">
                    <h1>Operator Management</h1>
                    <p>Review and control cruise operators on the platform</p>
                </div>

                <div className="om-controls">
                    <div className="om-search-bar">
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder="Search by business or email..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    <div className="om-filter">
                        <Filter size={18} />
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="All">All Status</option>
                            <option value="Approved">Approved</option>
                            <option value="Pending">Pending</option>
                            <option value="Suspended">Suspended</option>
                        </select>
                    </div>
                    <Link to="/admin/operators/add" className="om-add-btn">
                        <button className="om-add-btn-inner">+ Add Operator</button>
                    </Link>
                </div>
            </header>

            <div className="om-table-container">
                <table className="om-table">
                    <thead>
                        <tr>
                            <th>Business / Operator</th>
                            <th>Location</th>
                            <th>Cruises</th>
                            <th>Join Date</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredOperators.map((operator) => (
                            <tr key={operator.id}>
                                <td>
                                    <div className="om-operator-info">
                                        <div className="om-avatar">
                                            {operator.businessName.charAt(0)}
                                        </div>
                                        <div>
                                            <div className="om-biz-name">{operator.businessName}</div>
                                            <div className="om-email">
                                                <Mail size={12} /> {operator.email}
                                            </div>
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <div className="om-details">
                                        <MapPin size={14} /> {operator.region}
                                    </div>
                                </td>
                                <td>
                                    <div className="om-cruise-badge">
                                        <Ship size={14} /> {operator.cruiseCount}
                                    </div>
                                </td>
                                <td>
                                    <div className="om-date">{operator.dateJoined}</div>
                                </td>
                                <td>
                                    <span className={`om-status-pill status-${operator.status.toLowerCase()}`}>
                                        {operator.status}
                                    </span>
                                </td>
                                <td className="om-actions-cell">
                                    <div className="om-action-group">
                                        <button
                                            className="om-icon-btn"
                                            title="More Actions"
                                            onClick={() => setSelectedOperator(selectedOperator === operator.id ? null : operator.id)}
                                        >
                                            <MoreVertical size={18} />
                                        </button>

                                        <AnimatePresence>
                                            {selectedOperator === operator.id && (
                                                <motion.div
                                                    className="om-dropdown-menu"
                                                    initial={{ opacity: 0, scale: 0.95, y: -10 }}
                                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                                    exit={{ opacity: 0, scale: 0.95, y: -10 }}
                                                >
                                                    {operator.status !== 'Approved' && (
                                                        <button onClick={() => handleStatusUpdate(operator.id, 'Approved')}>
                                                            <CheckCircle size={16} color="#10b981" /> Approve
                                                        </button>
                                                    )}
                                                    {operator.status === 'Approved' && (
                                                        <button onClick={() => handleStatusUpdate(operator.id, 'Suspended')}>
                                                            <AlertCircle size={16} color="#ef4444" /> Suspend
                                                        </button>
                                                    )}
                                                    {operator.status === 'Suspended' && (
                                                        <button onClick={() => handleStatusUpdate(operator.id, 'Approved')}>
                                                            <CheckCircle size={16} color="#10b981" /> Reactivate
                                                        </button>
                                                    )}
                                                    {operator.status === 'Pending' && (
                                                        <button className="text-red" onClick={() => handleStatusUpdate(operator.id, 'Suspended')}>
                                                            <XCircle size={16} color="#ef4444" /> Reject
                                                        </button>
                                                    )}
                                                    <div className="om-divider"></div>
                                                    <button>
                                                        <Ship size={16} /> View Cruises
                                                    </button>
                                                    <button>
                                                        <Calendar size={16} /> View Bookings
                                                    </button>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {filteredOperators.length === 0 && (
                    <div className="om-empty-state">
                        <Search size={48} color="#cbd5e1" />
                        <h3>No operators found</h3>
                        <p>Try adjusting your search or filters to find what you're looking for.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default OperatorManagement;
