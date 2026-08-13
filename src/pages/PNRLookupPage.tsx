import React, { useState } from "react";
import { TopBar, Navbar, Footer } from "../components";
import SEO from "../components/SEO";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { Search, Calendar, MapPin, Users, AlertCircle, CheckCircle2, Ticket } from "lucide-react";
import "./PNRLookupPage.css";

import type { Booking } from "../types/booking";
import { bookingService } from "../services/bookingService";
import { useItineraryBySlug } from "../hooks/useItineraries";
import { popularRoutes } from "../data/routeData";
import defaultCruiseImg from "../assets/about/cruise9.webp";
import compassImg from "../assets/bookings-compass.png";

const PNRLookupPage: React.FC = () => {
    const [pnr, setPnr] = useState("");
    const [booking, setBooking] = useState<Booking | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const { data: apiItinerary } = useItineraryBySlug(booking?.itineraryId ?? null);
    const itineraryImage = apiItinerary?.heroImage
        || popularRoutes.find(r => r.name === booking?.itineraryName)?.image
        || defaultCruiseImg;

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!pnr.trim()) {
            setError("Please enter a PNR number");
            return;
        }

        setLoading(true);
        setError(null);
        setBooking(null);

        try {
            const { data, error: fetchError } = await bookingService.getByPNR(pnr.trim());
            
            if (fetchError) {
                setError(fetchError);
                setBooking(null);
            } else if (data) {
                setBooking(data);
                setError(null);
            } else {
                setError("PNR not found. Please check your PNR number and try again.");
                setBooking(null);
            }
        } catch (err) {
            setError("An unexpected error occurred. Please try again.");
            setBooking(null);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateStr: string) => {
        if (!dateStr) return '';
        
        try {
            // Parse YYYY-MM-DD format manually to avoid timezone issues
            const dateMatch = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
            if (dateMatch) {
                const year = parseInt(dateMatch[1], 10);
                const month = parseInt(dateMatch[2], 10) - 1; // Month is 0-indexed
                const day = parseInt(dateMatch[3], 10);
                
                // Create date in local timezone
                const date = new Date(year, month, day);
                
                if (isNaN(date.getTime())) {
                    return dateStr;
                }
                
                return date.toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                });
            }
            
            // Fallback for other formats
            const date = new Date(dateStr);
            if (isNaN(date.getTime())) {
                return dateStr;
            }
            
            return date.toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
            });
        } catch {
            return dateStr;
        }
    };

    const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
            case 'confirmed':
                return '#10b981';
            case 'pending':
                return '#f59e0b';
            case 'cancelled':
                return '#ef4444';
            case 'completed':
                return '#6366f1';
            default:
                return '#64748b';
        }
    };

    return (
        <div className="pnr-root">
            <SEO
                title="PNR Lookup - Crossindia Cruises"
                description="Look up your cruise booking using your PNR number. Check booking status, itinerary details, passenger information, payment confirmation, and download cruise tickets."
                keywords="PNR lookup, booking status, cruise booking"
                url="/pnr-lookup"
            />
            <TopBar />
            <Navbar />

            <div className="pnr-container">
                <div className="pnr-header">
                    <img src={compassImg} alt="" className="pnr-header-compass" />
                    <span className="pnr-sub-title">Track Your Journey</span>
                    <h1 className="pnr-main-title">PNR Lookup</h1>
                    <p className="pnr-description">
                        Enter your PNR number to view your booking details and tour information
                    </p>
                </div>

                <div className="pnr-search-section">
                    <form onSubmit={handleSearch} className="pnr-search-form">
                        <div className="pnr-input-wrapper">
                            <Search className="pnr-search-icon" />
                            <input
                                type="text"
                                value={pnr}
                                onChange={(e) => setPnr(e.target.value.toUpperCase())}
                                placeholder="Enter your PNR number (e.g., BT01-250209-001)"
                                className="pnr-input"
                                disabled={loading}
                            />
                        </div>
                        <button 
                            type="submit" 
                            className="pnr-search-button"
                            disabled={loading || !pnr.trim()}
                        >
                            {loading ? "Searching..." : "Search"}
                        </button>
                    </form>
                </div>

                <AnimatePresence mode="wait">
                    {error && (
                        <motion.div
                            className="pnr-error"
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                        >
                            <AlertCircle className="pnr-error-icon" />
                            <span>{error}</span>
                        </motion.div>
                    )}

                    {booking && (
                        <motion.div
                            className="pnr-booking-card"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.3 }}
                        >
                            <div className="pnr-card-header">
                                <div>
                                    <div className="pnr-success-badge">
                                        <CheckCircle2 size={20} />
                                        <span>Booking Found</span>
                                    </div>
                                    <h2 className="pnr-booking-title">{booking.itineraryName}</h2>
                                    <p className="pnr-booking-pnr">PNR: {booking.pnr || booking.bookingReference}</p>
                                </div>
                                <div className="pnr-status-badge" style={{ backgroundColor: getStatusColor(booking.bookingStatus) + '20', color: getStatusColor(booking.bookingStatus) }}>
                                    {booking.bookingStatus}
                                </div>
                            </div>

                            <div className="pnr-card-image">
                                <img
                                    src={itineraryImage}
                                    alt={booking.itineraryName}
                                />
                            </div>

                            <div className="pnr-card-content">
                                <div className="pnr-details-grid">
                                    <div className="pnr-detail-item">
                                        <Calendar className="pnr-detail-icon" />
                                        <div className="pnr-detail-content">
                                            <span className="pnr-detail-label">Journey Date</span>
                                            <span className="pnr-detail-value">{formatDate(booking.journeyDate)}</span>
                                        </div>
                                    </div>
                                    <div className="pnr-detail-item">
                                        <Users className="pnr-detail-icon" />
                                        <div className="pnr-detail-content">
                                            <span className="pnr-detail-label">Passengers</span>
                                            <span className="pnr-detail-value">{booking.totalPassengers} {booking.totalPassengers === 1 ? 'Passenger' : 'Passengers'}</span>
                                        </div>
                                    </div>
                                    <div className="pnr-detail-item">
                                        <MapPin className="pnr-detail-icon" />
                                        <div className="pnr-detail-content">
                                            <span className="pnr-detail-label">Route</span>
                                            <span className="pnr-detail-value">{booking.itineraryId}</span>
                                        </div>
                                    </div>
                                    <div className="pnr-detail-item">
                                        <Ticket className="pnr-detail-icon" />
                                        <div className="pnr-detail-content">
                                            <span className="pnr-detail-label">Booking ID</span>
                                            <span className="pnr-detail-value">{booking.id.split('-').pop()}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="pnr-passengers-section">
                                    <h3 className="pnr-section-title">Passenger Details</h3>
                                    <div className="pnr-passengers-list">
                                        {booking.passengers.map((passenger, index) => (
                                            <div key={index} className="pnr-passenger-item">
                                                <div className="pnr-passenger-info">
                                                    <span className="pnr-passenger-name">{passenger.name}</span>
                                                    <span className="pnr-passenger-details">
                                                        {passenger.type} • Age: {passenger.age} • {passenger.gender}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="pnr-customer-section">
                                    <h3 className="pnr-section-title">Contact Information</h3>
                                    <div className="pnr-customer-details">
                                        <div className="pnr-customer-item">
                                            <span className="pnr-customer-label">Name</span>
                                            <span className="pnr-customer-value">{booking.customerName}</span>
                                        </div>
                                        <div className="pnr-customer-item">
                                            <span className="pnr-customer-label">Email</span>
                                            <span className="pnr-customer-value">{booking.customerEmail}</span>
                                        </div>
                                        <div className="pnr-customer-item">
                                            <span className="pnr-customer-label">Phone</span>
                                            <span className="pnr-customer-value">{booking.customerPhone}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="pnr-payment-section">
                                    <div className="pnr-payment-info">
                                        <div className="pnr-payment-item">
                                            <span className="pnr-payment-label">Total Amount</span>
                                            <span className="pnr-payment-value">{booking.currency} {booking.totalAmount}</span>
                                        </div>
                                        <div className="pnr-payment-item">
                                            <span className="pnr-payment-label">Payment Status</span>
                                            <span className="pnr-payment-status" style={{ color: booking.paymentStatus === 'paid' ? '#10b981' : '#f59e0b' }}>
                                                {booking.paymentStatus}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {booking.specialRequests && (
                                    <div className="pnr-special-requests">
                                        <h3 className="pnr-section-title">Special Requests</h3>
                                        <p>{booking.specialRequests}</p>
                                    </div>
                                )}

                                <div className="pnr-actions">
                                    <Link 
                                        to={`/itinerary/${booking.itineraryId}`}
                                        className="pnr-action-button pnr-action-primary"
                                    >
                                        View Itinerary Details
                                    </Link>
                                    {booking.userId && (
                                        <Link 
                                            to="/my-bookings"
                                            className="pnr-action-button pnr-action-secondary"
                                        >
                                            View All Bookings
                                        </Link>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <div style={{ height: "100px" }}></div>
            <Footer />
        </div>
    );
};

export default PNRLookupPage;
