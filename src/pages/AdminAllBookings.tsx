import React, { useEffect, useState } from 'react';
import {
    Search,

    Download,
    Eye,

    Loader2,
    Calendar,
    Users,
    CheckCircle,
    XCircle,
    Clock
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { bookingService } from '../services/bookingService';
import { supabaseAdmin } from '../lib/supabaseAdmin';
import type { Booking } from '../types/booking';
import './AdminAllBookings.css';

type AdminBookingsVariant = 'all' | 'enquiry';

interface AdminAllBookingsProps {
    /** 'enquiry' lists only limited-itinerary requests (booking_kind = enquiry). */
    variant?: AdminBookingsVariant;
}

const AdminAllBookings: React.FC<AdminAllBookingsProps> = ({ variant = 'all' }) => {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [filteredBookings, setFilteredBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    useEffect(() => {
        loadBookings();
    }, [variant]);

    useEffect(() => {
        filterBookings();
    }, [searchTerm, statusFilter, bookings]);

    const loadBookings = async () => {
        setLoading(true);
        const { data, error } = await bookingService.getAll(supabaseAdmin, {
            bookingKind: variant === 'enquiry' ? 'enquiry' : 'direct'
        });
        if (error) {
            console.error(error);
            // Could add toast notification here
        } else {
            const list = data || [];
            setBookings(list);
            setFilteredBookings(list);
        }
        setLoading(false);
    };

    const filterBookings = () => {
        let result = [...bookings];

        // Search
        if (searchTerm) {
            const lowerTerm = searchTerm.toLowerCase();
            result = result.filter(b =>
                b.customerName.toLowerCase().includes(lowerTerm) ||
                b.bookingReference.toLowerCase().includes(lowerTerm) ||
                b.customerEmail.toLowerCase().includes(lowerTerm) ||
                b.itineraryName.toLowerCase().includes(lowerTerm)
            );
        }

        // Status Filter
        if (statusFilter !== 'all') {
            result = result.filter(b => b.bookingStatus === statusFilter);
        }

        setFilteredBookings(result);
    };

    const formatDate = (dateString: string) => {
        if (!dateString) return 'N/A';
        
        try {
            // Parse YYYY-MM-DD format manually to avoid timezone issues
            const dateMatch = dateString.match(/^(\d{4})-(\d{2})-(\d{2})/);
            if (dateMatch) {
                const year = parseInt(dateMatch[1], 10);
                const month = parseInt(dateMatch[2], 10) - 1; // Month is 0-indexed
                const day = parseInt(dateMatch[3], 10);
                
                // Create date in local timezone
                const date = new Date(year, month, day);
                
                if (isNaN(date.getTime())) {
                    return dateString;
                }
                
                return date.toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                });
            }
            
            // Fallback for other formats (including timestamps)
            const date = new Date(dateString);
            if (isNaN(date.getTime())) {
                return dateString;
            }
            
            return date.toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        } catch {
            return dateString;
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'confirmed': return <CheckCircle size={14} />;
            case 'cancelled': return <XCircle size={14} />;
            case 'pending': return <Clock size={14} />;
            default: return null;
        }
    };

    const exportToCSV = () => {
        if (!filteredBookings.length) return;

        // Define headers
        const headers = [
            "Booking Reference",
            "Customer Name",
            "Email",
            "Phone",
            "Itinerary",
            "Journey Date",
            "Total Passengers",
            "Total Amount",
            "Payment Method",
            "Payment Status",
            "Booking Status",
            "Transaction ID",
            "Created At"
        ];

        // Format data rows
        const rows = filteredBookings.map(b => [
            b.bookingReference,
            b.customerName,
            b.customerEmail,
            b.customerPhone,
            b.itineraryName,
            b.journeyDate,
            b.totalPassengers,
            b.totalAmount,
            b.paymentMethod,
            b.paymentStatus,
            b.bookingStatus,
            b.transactionId || 'N/A',
            new Date(b.createdAt).toLocaleString('en-IN')
        ]);

        // Combine headers and rows
        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
        ].join('\n');

        // Create download link
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute(
            'download',
            `${variant === 'enquiry' ? 'booking_enquiries' : 'bookings'}_export_${new Date().toISOString().split('T')[0]}.csv`
        );
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="admin-bookings-page">
            <header className="ab-header">
                <h1>{variant === 'enquiry' ? 'Booking (Enquiry)' : 'Booking (Paid)'}</h1>
                <p>
                    {variant === 'enquiry'
                        ? 'Limited-availability requests: guest details and sailing preferences. Follow up within 24 hours.'
                        : 'Direct bookings from always-available itineraries (online / confirmed flow). Enquiry requests are under Booking (Enquiry).'}
                </p>
            </header>

            <div className="ab-controls">
                <div className="ab-search-wrapper">
                    <Search className="ab-search-icon" size={18} />
                    <input
                        type="text"
                        placeholder="Search by ID, name, email..."
                        className="ab-search-input"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="ab-filters">
                    <select
                        className="ab-filter-select"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="all">All Status</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="pending">Pending</option>
                        <option value="cancelled">Cancelled</option>
                        <option value="completed">Completed</option>
                    </select>

                    <button
                        onClick={exportToCSV}
                        className="ab-filter-select"
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
                        disabled={filteredBookings.length === 0}
                    >
                        <Download size={14} /> Export CSV
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="ab-loading">
                    <Loader2 className="animate-spin" size={32} />
                    <p>Loading bookings...</p>
                </div>
            ) : filteredBookings.length === 0 ? (
                <div className="ab-empty">
                    <p>No bookings found matching your criteria.</p>
                </div>
            ) : (
                <div className="ab-table-container">
                    <table className="ab-table">
                        <thead>
                            <tr>
                                <th>Booking Ref</th>
                                <th>Customer</th>
                                <th>Cruise Details</th>
                                <th>Amount</th>
                                <th>Method</th>
                                <th>Payment</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredBookings.map((booking) => (
                                <tr key={booking.id}>
                                    <td data-label="Booking Ref">
                                        <span className="ab-booking-ref">#{booking.bookingReference.substring(0, 8)}</span>
                                        <div className="ab-customer-meta" style={{ marginTop: '4px' }}>
                                            {formatDate(booking.createdAt)}
                                        </div>
                                    </td>
                                    <td data-label="Customer">
                                        <div className="ab-customer-name">{booking.customerName}</div>
                                        <div className="ab-customer-meta">{booking.customerEmail}</div>
                                        <div className="ab-customer-meta">{booking.customerPhone}</div>
                                    </td>
                                    <td data-label="Cruise Details">
                                        <div style={{ fontWeight: 500, color: '#1e293b' }}>{booking.itineraryName}</div>
                                        <div className="ab-customer-meta" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                                                <Calendar size={12} /> {formatDate(booking.journeyDate)}
                                            </span>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                                                <Users size={12} /> {booking.totalPassengers}
                                            </span>
                                        </div>
                                    </td>
                                    <td data-label="Amount">
                                        <div className="ab-amount">
                                            {booking.currency} {booking.totalAmount.toLocaleString('en-IN')}
                                        </div>
                                    </td>
                                    <td data-label="Method">
                                        <div className="ab-payment-method">
                                            {booking.paymentMethod === 'online' ? (
                                                <span className="ab-badge-online">Online</span>
                                            ) : booking.paymentMethod === 'pay_at_dock' ? (
                                                <span className="ab-badge-cash">Pay at dock</span>
                                            ) : (
                                                <span className="ab-badge-cash">Cash</span>
                                            )}
                                        </div>
                                    </td>
                                    <td data-label="Payment">
                                        <div className={`ab-payment-status ab-payment-${booking.paymentStatus}`}>
                                            {booking.paymentStatus === 'paid' ? <CheckCircle size={14} /> : <Clock size={14} />}
                                            <span style={{ textTransform: 'capitalize' }}>{booking.paymentStatus}</span>
                                        </div>
                                    </td>
                                    <td data-label="Status">
                                        <span className={`ab-status-badge ab-status-${booking.bookingStatus}`}>
                                            {getStatusIcon(booking.bookingStatus)}
                                            <span style={{ marginLeft: '4px' }}>{booking.bookingStatus}</span>
                                        </span>
                                    </td>
                                    <td className="ab-actions" data-label="Actions">
                                        <Link to={`/admin/bookings/${booking.id}`} title="View Details">
                                            <button>
                                                <Eye size={18} />
                                            </button>
                                        </Link>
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

export default AdminAllBookings;
