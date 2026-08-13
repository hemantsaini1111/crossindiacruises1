import React, { useEffect, useState } from 'react';
import {
    Search,
    Download,
    Trash2,
    Loader2,
    Calendar,
    Users,
    Mail,
    Phone,
    MapPin,
    AlertCircle
} from 'lucide-react';
import { enquiryService, type Enquiry } from '../services/enquiryService';
import { supabaseAdmin } from '../lib/supabaseAdmin';
import './AdminEnquiries.css';

const AdminEnquiries: React.FC = () => {
    const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
    const [filteredEnquiries, setFilteredEnquiries] = useState<Enquiry[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    useEffect(() => {
        loadEnquiries();
    }, []);

    useEffect(() => {
        filterEnquiries();
    }, [searchTerm, statusFilter, enquiries]);

    const loadEnquiries = async () => {
        setLoading(true);
        // Using admin client context if needed
        const { data, error } = await enquiryService.getAll(supabaseAdmin);
        if (error) {
            console.error('[AdminEnquiries] Error loading enquiries:', error);
        } else {
            const list = data || [];
            setEnquiries(list);
            setFilteredEnquiries(list);
        }
        setLoading(false);
    };

    const filterEnquiries = () => {
        let result = [...enquiries];

        // Search
        if (searchTerm) {
            const lowerTerm = searchTerm.toLowerCase();
            result = result.filter(e =>
                e.fullName.toLowerCase().includes(lowerTerm) ||
                e.email.toLowerCase().includes(lowerTerm) ||
                e.phone.toLowerCase().includes(lowerTerm) ||
                e.destination.toLowerCase().includes(lowerTerm)
            );
        }

        // Status Filter
        if (statusFilter !== 'all') {
            result = result.filter(e => e.status === statusFilter);
        }

        setFilteredEnquiries(result);
    };

    const handleUpdateStatus = async (id: string, newStatus: string) => {
        const confirmChange = window.confirm(`Change enquiry status to "${newStatus}"?`);
        if (!confirmChange) return;

        const { error } = await enquiryService.updateStatus(id, newStatus, supabaseAdmin);
        if (error) {
            alert('Failed to update status: ' + error);
        } else {
            setEnquiries(prev => prev.map(e => e.id === id ? { ...e, status: newStatus } : e));
        }
    };

    const handleDelete = async (id: string) => {
        const confirmDelete = window.confirm('Are you sure you want to delete this enquiry? This action cannot be undone.');
        if (!confirmDelete) return;

        const { error } = await enquiryService.delete(id, supabaseAdmin);
        if (error) {
            alert('Failed to delete enquiry: ' + error);
        } else {
            setEnquiries(prev => prev.filter(e => e.id !== id));
        }
    };

    const formatDate = (dateString: string) => {
        if (!dateString) return 'N/A';
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch {
            return dateString;
        }
    };

    const exportToCSV = () => {
        if (!filteredEnquiries.length) return;

        const headers = [
            "Reference ID",
            "Submitted Date",
            "Customer Name",
            "Email",
            "Phone",
            "Destination",
            "Travel Date",
            "Adults",
            "Children",
            "Cabin Preference",
            "Message / Special Requirements",
            "Status"
        ];

        const rows = filteredEnquiries.map(e => [
            e.id.substring(0, 8),
            formatDate(e.createdAt),
            e.fullName,
            e.email,
            e.phone,
            e.destination,
            e.travelDate,
            e.adults,
            e.children,
            e.cabinPreference || 'N/A',
            e.message || 'N/A',
            e.status
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `send_enquiry_results_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="admin-enquiries-page">
            <header className="ae-header">
                <h1>Send Enquiry Results</h1>
                <p>Track guest custom booking requests and travel preferences submitted through the website.</p>
            </header>

            <div className="ae-controls">
                <div className="ae-search-wrapper">
                    <Search className="ae-search-icon" size={18} />
                    <input
                        type="text"
                        placeholder="Search by name, email, destination..."
                        className="ae-search-input"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="ae-filters">
                    <select
                        className="ae-filter-select"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="all">All Status</option>
                        <option value="pending">Pending</option>
                        <option value="contacted">Contacted</option>
                        <option value="resolved">Resolved</option>
                    </select>

                    <button
                        onClick={exportToCSV}
                        className="ae-filter-select"
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
                        disabled={filteredEnquiries.length === 0}
                    >
                        <Download size={14} /> Export CSV
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="ae-loading">
                    <Loader2 className="animate-spin text-teal-600" size={32} />
                    <p>Loading enquiries...</p>
                </div>
            ) : filteredEnquiries.length === 0 ? (
                <div className="ae-empty">
                    <AlertCircle size={40} className="text-gray-400 mb-2" />
                    <p>No custom enquiries found.</p>
                </div>
            ) : (
                <div className="ae-table-container">
                    <table className="ae-table">
                        <thead>
                            <tr>
                                <th>Ref ID</th>
                                <th>Customer Details</th>
                                <th>Travel Specifications</th>
                                <th>Cabin & Message</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredEnquiries.map((enquiry) => (
                                <tr key={enquiry.id}>
                                    <td data-label="Ref ID">
                                        <span className="ae-ref">#{enquiry.id.substring(0, 8)}</span>
                                        <div className="ae-date">{formatDate(enquiry.createdAt)}</div>
                                    </td>
                                    <td data-label="Customer Details">
                                        <div className="ae-customer-name">{enquiry.fullName}</div>
                                        <div className="ae-customer-meta">
                                            <a href={`mailto:${enquiry.email}`} className="flex items-center gap-1 hover:underline">
                                                <Mail size={12} /> {enquiry.email}
                                            </a>
                                            <a href={`tel:${enquiry.phone}`} className="flex items-center gap-1 hover:underline mt-1">
                                                <Phone size={12} /> {enquiry.phone}
                                            </a>
                                        </div>
                                    </td>
                                    <td data-label="Travel Specifications">
                                        <div className="ae-dest"><MapPin size={14} className="inline text-teal-600" /> {enquiry.destination}</div>
                                        <div className="ae-specs mt-1">
                                            <span className="flex items-center gap-1">
                                                <Calendar size={12} /> Pref Month: {enquiry.travelDate}
                                            </span>
                                            <span className="flex items-center gap-1 mt-1">
                                                <Users size={12} /> Adults: {enquiry.adults} | Children: {enquiry.children}
                                            </span>
                                        </div>
                                    </td>
                                    <td data-label="Cabin & Message">
                                        <div className="ae-cabin">
                                            <strong>Cabin:</strong> {enquiry.cabinPreference || 'Not Specified'}
                                        </div>
                                        {enquiry.message && (
                                            <div className="ae-msg-box mt-1" title={enquiry.message}>
                                                {enquiry.message}
                                            </div>
                                        )}
                                    </td>
                                    <td data-label="Status">
                                        <select
                                            className={`ae-status-select ae-status-${enquiry.status}`}
                                            value={enquiry.status}
                                            onChange={(e) => handleUpdateStatus(enquiry.id, e.target.value)}
                                        >
                                            <option value="pending">Pending</option>
                                            <option value="contacted">Contacted</option>
                                            <option value="resolved">Resolved</option>
                                        </select>
                                    </td>
                                    <td className="ae-actions" data-label="Actions">
                                        <button
                                            onClick={() => handleDelete(enquiry.id)}
                                            className="btn-ae-delete"
                                            title="Delete Enquiry"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default AdminEnquiries;
