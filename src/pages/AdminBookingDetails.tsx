import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
    ChevronLeft,
    Calendar,
    Users,
    CheckCircle,
    XCircle,
    Clock,
    CreditCard,
    Printer,
    Mail,
    Phone,
    MapPin,
    User,
    FileText,
    Download
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { bookingService } from '../services/bookingService';
import { supabaseAdmin } from '../lib/supabaseAdmin';
import type { Booking } from '../types/booking';
import './AdminBookingDetails.css';

const AdminBookingDetails: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [booking, setBooking] = useState<Booking | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (id) {
            loadBooking(id);
        }
    }, [id]);

    const loadBooking = async (bookingId: string) => {
        setLoading(true);
        // Pass supabaseAdmin to access admin-only booking details
        const { data, error } = await bookingService.getById(bookingId, supabaseAdmin);
        if (error) {
            setError(error);
        } else {
            setBooking(data);
        }
        setLoading(false);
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
                    month: 'long',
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
                month: 'long',
                day: 'numeric'
            });
        } catch {
            return dateString;
        }
    };

    const formatTime = (dateString: string) => {
        return new Date(dateString).toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const handlePrint = () => {
        window.print();
    };

    const handleDownloadPDF = async () => {
        const input = document.getElementById('printable-area');
        if (!input) return;

        try {
            const canvas = await html2canvas(input, {
                scale: 2,
                logging: false,
                useCORS: true,
                ignoreElements: (element) => element.classList.contains('no-print')
            });

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            const imgWidth = pdfWidth;
            const imgHeight = (canvas.height * imgWidth) / canvas.width;

            let heightLeft = imgHeight;
            let position = 0;

            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pdfHeight;

            while (heightLeft >= 0) {
                position = heightLeft - imgHeight;
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
                heightLeft -= pdfHeight;
            }

            pdf.save(`Booking_${booking?.bookingReference || 'Details'}.pdf`);
        } catch (err) {
            console.error('Error generating PDF:', err);
            alert('Failed to generate PDF. Please try again.');
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'confirmed':
                return <span className="abd-badge abd-badge-success"><CheckCircle size={14} /> Confirmed</span>;
            case 'cancelled':
                return <span className="abd-badge abd-badge-error"><XCircle size={14} /> Cancelled</span>;
            case 'pending':
                return <span className="abd-badge abd-badge-warning"><Clock size={14} /> Pending</span>;
            case 'completed':
                return <span className="abd-badge abd-badge-info"><CheckCircle size={14} /> Completed</span>;
            default:
                return <span className="abd-badge abd-badge-default">{status}</span>;
        }
    };

    const getPaymentBadge = (status: string) => {
        switch (status) {
            case 'paid':
                return <span className="abd-badge abd-badge-success"><CheckCircle size={14} /> Paid</span>;
            case 'pending':
                return <span className="abd-badge abd-badge-warning"><Clock size={14} /> Pending</span>;
            case 'failed':
                return <span className="abd-badge abd-badge-error"><XCircle size={14} /> Failed</span>;
            case 'refunded':
                return <span className="abd-badge abd-badge-default">Refunded</span>;
            default:
                return <span className="abd-badge abd-badge-default">{status}</span>;
        }
    };

    if (loading) {
        return (
            <div className="abd-loading">
                <div className="abd-spinner"></div>
                <p>Loading booking details...</p>
            </div>
        );
    }

    if (error || !booking) {
        return (
            <div className="abd-error">
                <h2>Error Loading Booking</h2>
                <p>{error || 'Booking not found'}</p>
                <Link to="/admin/all-bookings" className="abd-btn abd-btn-secondary">Back to Booking (Paid)</Link>
            </div>
        );
    }

    // Extract passengers safely
    const passengers = booking.passengers || [];

    // Extract primary contact details safely
    const contactDetails = booking.primaryContactDetails || {};

    return (
        <div className="admin-booking-details-page" id="printable-area">
            {/* Header */}
            <div className="abd-header">
                <div className="abd-header-left">
                    <button onClick={() => navigate('/admin/all-bookings')} className="abd-back-btn no-print">
                        <ChevronLeft size={20} /> Back
                    </button>
                    <div>
                        <h1>Booking #{booking.bookingReference.substring(0, 8)}</h1>
                        <p className="abd-meta">Created on {formatDate(booking.createdAt)} at {formatTime(booking.createdAt)}</p>
                    </div>
                </div>
                <div className="abd-header-actions no-print">
                    <button onClick={handlePrint} className="abd-btn abd-btn-secondary">
                        <Printer size={16} /> Print
                    </button>
                    <button onClick={handleDownloadPDF} className="abd-btn abd-btn-secondary">
                        <Download size={16} /> Download PDF
                    </button>
                </div>
            </div>

            <div className="abd-grid">
                {/* Main Content - Left Column */}
                <div className="abd-main">

                    {/* Cruise Information */}
                    <section className="abd-card">
                        <div className="abd-card-header">
                            <h2>Cruise Information</h2>
                        </div>
                        <div className="abd-card-content">
                            <div className="abd-info-row">
                                <div className="abd-info-label">Itinerary</div>
                                <div className="abd-info-value abd-highlight">{booking.itineraryName}</div>
                            </div>
                            <div className="abd-info-grid">
                                <div className="abd-info-item">
                                    <div className="abd-info-label">Journey Date</div>
                                    <div className="abd-info-value">
                                        <Calendar size={16} /> {formatDate(booking.journeyDate)}
                                    </div>
                                </div>
                                <div className="abd-info-item">
                                    <div className="abd-info-label">Total Passengers</div>
                                    <div className="abd-info-value">
                                        <Users size={16} /> {booking.totalPassengers} People
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Passenger Details */}
                    <section className="abd-card">
                        <div className="abd-card-header">
                            <h2>Passenger Details</h2>
                        </div>
                        <div className="abd-table-container">
                            <table className="abd-table">
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Age</th>
                                        <th>Gender</th>
                                        <th>Nationality</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {passengers.map((passenger, index) => (
                                        <tr key={index}>
                                            <td>
                                                <div className="abd-passenger-name">
                                                    <User size={14} /> {passenger.name}
                                                </div>
                                            </td>
                                            <td>{passenger.age} years</td>
                                            <td style={{ textTransform: 'capitalize' }}>{passenger.gender}</td>
                                            <td>{passenger.nationality}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* Customer Responses / Additional Info */}
                    <section className="abd-card">
                        <div className="abd-card-header">
                            <h2>Additional Information</h2>
                        </div>
                        <div className="abd-card-content">
                            <div className="abd-info-grid">
                                <div className="abd-info-item">
                                    <div className="abd-info-label">Dietary Preference</div>
                                    <div className="abd-info-value">{booking.dietaryPreference || 'None'}</div>
                                </div>
                                <div className="abd-info-item">
                                    <div className="abd-info-label">Special Requests</div>
                                    <div className="abd-info-value">{booking.specialRequests || 'None'}</div>
                                </div>
                                <div className="abd-info-item full-width">
                                    <div className="abd-info-label">Ordering Customer Address</div>
                                    <div className="abd-info-value">
                                        <MapPin size={16} className="inline-icon" />
                                        {contactDetails.address || 'Address not provided'}
                                    </div>
                                </div>
                                {contactDetails.idType && (
                                    <div className="abd-info-item">
                                        <div className="abd-info-label">ID Proof ({contactDetails.idType})</div>
                                        <div className="abd-info-value">{contactDetails.idNumber}</div>
                                    </div>
                                )}
                            </div>

                            {booking.medicalInfo && (
                                <div className="abd-alert">
                                    <div className="abd-alert-title">Medical Information</div>
                                    <div className="abd-alert-body">{booking.medicalInfo}</div>
                                </div>
                            )}
                        </div>
                    </section>
                </div>

                {/* Sidebar - Right Column */}
                <div className="abd-sidebar">

                    {/* Status Card */}
                    <section className="abd-card">
                        <div className="abd-card-header">
                            <h2>Status & Payment</h2>
                        </div>
                        <div className="abd-card-content">
                            <div className="abd-status-row">
                                <span>Booking Status</span>
                                {getStatusBadge(booking.bookingStatus)}
                            </div>
                            <div className="abd-status-row">
                                <span>Request type</span>
                                <span style={{ fontWeight: 600, color: booking.bookingKind === 'enquiry' ? '#b45309' : '#334155' }}>
                                    {booking.bookingKind === 'enquiry' ? 'Enquiry (limited itinerary)' : 'Direct booking'}
                                </span>
                            </div>
                            <div className="abd-status-row">
                                <span>Payment Status</span>
                                {getPaymentBadge(booking.paymentStatus)}
                            </div>
                            <div className="abd-status-row">
                                <span>Payment Method</span>
                                <div className="abd-payment-method-box">
                                    {booking.paymentMethod === 'online' ? (
                                        <>
                                            <CreditCard size={14} /> Online Payment
                                        </>
                                    ) : booking.paymentMethod === 'pay_at_dock' ? (
                                        <>
                                            <FileText size={14} /> Pay at dock
                                        </>
                                    ) : (
                                        <>
                                            <FileText size={14} /> Cash / Pay at Venue
                                        </>
                                    )}
                                </div>
                            </div>
                            <div className="abd-transaction-info">
                                <small>Transaction ID</small>
                                {booking.paymentMethod === 'online' && booking.transactionId ? (
                                    <code>{booking.transactionId}</code>
                                ) : (
                                    <span style={{ color: '#64748b', fontStyle: 'italic' }}>Pending</span>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Customer Contact */}
                    <section className="abd-card">
                        <div className="abd-card-header">
                            <h2>Customer Contact</h2>
                        </div>
                        <div className="abd-card-content">
                            <div className="abd-customer-profile">
                                <div className="abd-avatar">
                                    {booking.customerName.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <h3>{booking.customerName}</h3>
                                    <span>Client</span>
                                </div>
                            </div>
                            <div className="abd-contact-links">
                                <a href={`mailto:${booking.customerEmail}`} className="abd-contact-link">
                                    <Mail size={16} /> {booking.customerEmail}
                                </a>
                                <a href={`tel:${booking.customerPhone}`} className="abd-contact-link">
                                    <Phone size={16} /> {booking.customerPhone}
                                </a>
                            </div>
                        </div>
                    </section>

                    {/* Payment Summary */}
                    <section className="abd-card">
                        <div className="abd-card-header">
                            <h2>Payment Summary</h2>
                        </div>
                        <div className="abd-card-content">
                            <div className="abd-summary-row">
                                <span>Base Amount</span>
                                <span>{booking.currency} {(booking.totalAmount * 0.95).toLocaleString('en-IN')}</span>
                            </div>
                            <div className="abd-summary-row">
                                <span>Taxes (approx)</span>
                                <span>{booking.currency} {(booking.totalAmount * 0.05).toLocaleString('en-IN')}</span>
                            </div>
                            <div className="abd-divider"></div>
                            <div className="abd-summary-total">
                                <span>Total Paid</span>
                                <span>{booking.currency} {booking.totalAmount.toLocaleString('en-IN')}</span>
                            </div>
                        </div>
                    </section>

                </div>
            </div>
        </div>
    );
};

export default AdminBookingDetails;
