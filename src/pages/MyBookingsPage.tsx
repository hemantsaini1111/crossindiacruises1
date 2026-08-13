
import React, { useState, useEffect } from "react";
import { TopBar, Navbar, Footer } from "../components";
import SEO from "../components/SEO";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { jsPDF } from "jspdf";
import { QrCode, X, Download, Calendar, Clock, MapPin, Users, ExternalLink, AlertTriangle } from "lucide-react";
import "./MyBookingsPage.css";

import type { Booking } from "../types/booking";
import { useAuth } from "../context/AuthContext";
import { bookingService } from "../services/bookingService";
import { formatDate as formatDateUtil } from "../lib/dateUtils";
import { useItineraryBySlug, useItinerariesList } from "../hooks/useItineraries";
import { popularRoutes } from "../data/routeData";
import defaultCruiseImg from "../assets/about/cruise9.webp";
import compassImg from "../assets/bookings-compass.png";

const MyBookingsPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'upcoming' | 'past'>('upcoming');
    const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
    const [bookingsList, setBookingsList] = useState<Booking[]>([]);
    const { data: selectedItineraryFromApi } = useItineraryBySlug(selectedBooking?.itineraryId ?? null);
    const { items: itinerariesList } = useItinerariesList();
    const [isLoading, setIsLoading] = useState(true);
    const [cancellingBooking, setCancellingBooking] = useState<string | null>(null);
    const [cancelReason, setCancelReason] = useState('');
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [bookingToCancel, setBookingToCancel] = useState<Booking | null>(null);
    const { user, loading: authLoading } = useAuth();

    useEffect(() => {
        window.scrollTo(0, 0);
        if (!authLoading) {
            fetchBookings();
        }
    }, [user, authLoading]);

    const fetchBookings = async () => {
        setIsLoading(true);

        // Require auth: bookings are linked to user_id in Supabase
        if (!user) {
            setBookingsList([]);
            setIsLoading(false);
            return;
        }

        try {
            // Simulate network delay for smoother loading state
            await new Promise(resolve => setTimeout(resolve, 600));

            const { data, error } = await bookingService.getByUser();

            if (error) {
                console.error("Failed to fetch bookings from backend:", error);
                setBookingsList([]);
            } else {
                setBookingsList(data);
            }
        } catch (e) {
            console.error("Unexpected error fetching bookings", e);
            setBookingsList([]);
        }
        setIsLoading(false);
    };

    // const handleCancelBooking = (booking: Booking) => {
    //     setBookingToCancel(booking);
    //     setShowCancelModal(true);
    //     setCancelReason('');
    // };

    const confirmCancelBooking = async () => {
        if (!bookingToCancel) return;

        setCancellingBooking(bookingToCancel.id);
        try {
            const { error } = await bookingService.cancel(bookingToCancel.id);

            if (error) {
                alert('Failed to cancel booking. Please contact support if this persists.');
            } else {
                await fetchBookings();
                setShowCancelModal(false);
                setBookingToCancel(null);
                alert('Booking cancelled successfully');
            }
        } catch (error) {
            alert('Failed to cancel booking. Please try again.');
        } finally {
            setCancellingBooking(null);
        }
    };

    const closeCancelModal = () => {
        setShowCancelModal(false);
        setBookingToCancel(null);
        setCancelReason('');
    };

    // Filter bookings based on tab
    const now = new Date();
    // Set to start of today for accurate date comparison
    now.setHours(0, 0, 0, 0);
    
    const bookings = bookingsList.filter(b => {
        // Parse YYYY-MM-DD format manually to avoid timezone issues
        const dateMatch = b.journeyDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
        let bDate: Date;
        
        if (dateMatch) {
            const year = parseInt(dateMatch[1], 10);
            const month = parseInt(dateMatch[2], 10) - 1;
            const day = parseInt(dateMatch[3], 10);
            bDate = new Date(year, month, day);
        } else {
            bDate = new Date(b.journeyDate);
            bDate.setHours(0, 0, 0, 0);
        }
        
        if (activeTab === 'upcoming') {
            return bDate >= now || b.bookingStatus === 'pending';
        } else {
            return bDate < now && b.bookingStatus !== 'pending';
        }
    });

    // const [ratings, setRatings] = useState<{ [key: string]: number }>({});

    const handleDownloadReceipt = (booking: Booking) => {
        const doc = new jsPDF();
        const goldColor = "#c19b6d";
        const darkColor = "#111327";

        // Header Branding
        doc.setFillColor(darkColor);
        doc.rect(0, 0, 210, 40, 'F');

        doc.setTextColor("#ffffff");
        doc.setFontSize(22);
        doc.setFont("helvetica", "bold");
        doc.text("Crossindia Cruises", 20, 25);

        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.text("Official Booking Receipt", 150, 25);

        // Booking Info Block
        doc.setTextColor(darkColor);
        doc.setFontSize(16);
        doc.setFont("helvetica", "bold");
        doc.text("Receipt For:", 20, 60);

        doc.setFontSize(12);
        doc.setTextColor(goldColor);
        doc.text(booking.itineraryName, 20, 70);

        doc.setTextColor("#666666");
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.text(`Booking ID: ${booking.id}`, 20, 78);
        doc.text(`Date of Issue: ${new Date().toLocaleDateString()}`, 150, 78);

        // Separator
        doc.setDrawColor(230, 230, 230);
        doc.line(20, 85, 190, 85);

        // Details Grid Replacement (List Format for PDF)
        const startY = 100;
        const lineItemHeight = 10;

        const details = [
            { label: "Travel Date", value: booking.journeyDate },
            { label: "Duration", value: "See Itinerary" },
            { label: "Route", value: booking.itineraryId },
            { label: "Passengers", value: `${booking.totalPassengers} Adults` },
            { label: "Status", value: booking.bookingStatus }
        ];

        details.forEach((detail, index) => {
            const y = startY + (index * lineItemHeight);
            doc.setFont("helvetica", "bold");
            doc.text(detail.label, 20, y);
            doc.setFont("helvetica", "normal");
            doc.text(detail.value, 80, y);
        });

        // Price Section
        doc.setFillColor(250, 252, 255);
        doc.rect(20, 160, 170, 25, 'F');
        doc.setDrawColor(goldColor);
        doc.rect(20, 160, 170, 25, 'S');

        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(darkColor);
        doc.text("Total Amount Paid:", 30, 176);

        // Clean the price string to handle both data formats
        // const cleanPrice = booking.totalPrice.replace('₹', '').trim();
        doc.setTextColor(goldColor);
        doc.text(`${booking.currency || 'Rs.'} ${booking.totalAmount}`, 150, 176);

        // Contact Info
        doc.setTextColor("#111327");
        doc.setFontSize(12);
        doc.text("Support Information", 20, 210);
        doc.setFontSize(9);
        doc.setTextColor("#888888");
        doc.text(`Agent: Crossindia Support`, 20, 220);
        doc.text(`Phone: +91 82829 06050`, 20, 226);
        doc.text(`Email: info@crossindiacruises.com`, 20, 232);

        // Footer
        doc.setFontSize(8);
        doc.setTextColor("#bbbbbb");
        doc.text("Thank you for choosing Crossindia Cruises. Wish you a royal journey.", 105, 280, { align: "center" });

        doc.save(`Receipt-${booking.id}.pdf`);
    };

    const handlePrintTicket = (booking: Booking) => {
        const doc = new jsPDF({
            orientation: 'landscape',
            unit: 'mm',
            format: 'a5'
        });

        const goldColor = "#c19b6d";
        const darkColor = "#111327";

        // Background
        doc.setFillColor("#ffffff");
        doc.rect(0, 0, 210, 148, 'F');

        // Draw Ticket Border
        doc.setDrawColor(darkColor);
        doc.setLineWidth(0.5);
        doc.rect(5, 5, 200, 138, 'S');

        // Header
        doc.setFillColor(darkColor);
        doc.rect(5, 5, 200, 20, 'F');
        doc.setTextColor("#ffffff");
        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.text("BOARDING PASS - Crossindia Cruises", 10, 18);
        doc.setFontSize(10);
        doc.text(`PASS ID: ${booking.id}`, 160, 18);

        // Perforation Line
        doc.setDrawColor("#cccccc");
        (doc as any).setLineDash([2, 1], 0);
        doc.line(60, 25, 60, 143);
        (doc as any).setLineDash([], 0);

        // STUB (LEFT)
        doc.setTextColor(darkColor);
        doc.setFontSize(8);
        doc.text("GUEST NAME", 10, 35);
        doc.setFontSize(10);
        doc.text("VALUED CUSTOMER", 10, 42);

        doc.setFontSize(8);
        doc.text("CRUISE ID", 10, 55);
        doc.setFontSize(10);
        doc.text(booking.id.split('-').pop() || "", 10, 62);

        doc.setFontSize(8);
        doc.text("CLASS", 10, 75);
        doc.setFontSize(10);
        doc.text("ROYAL VOYAGER", 10, 82);

        doc.setFontSize(8);
        doc.text("PASSENGERS", 10, 95);
        doc.setFontSize(10);
        doc.text(`${booking.totalPassengers} ADULTS`, 10, 102);

        // MAIN (RIGHT)
        doc.setFontSize(22);
        doc.setTextColor(goldColor);
        doc.setFont("helvetica", "bold");
        doc.text(booking.itineraryName, 70, 45);

        doc.setFontSize(10);
        doc.setTextColor("#666666");
        doc.setFont("helvetica", "normal");
        doc.text(`Official voyage passage for selected destination`, 70, 52);

        // Grid Details
        const gridX1 = 70;
        const gridX2 = 130;
        const gridY1 = 70;
        const gridY2 = 95;

        // Departure
        doc.setTextColor("#999999");
        doc.setFontSize(8);
        doc.text("DEPARTURE DATE", gridX1, gridY1);
        doc.setTextColor(darkColor);
        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.text(booking.journeyDate, gridX1, gridY1 + 6);

        // Duration
        doc.setTextColor("#999999");
        doc.setFontSize(8);
        doc.text("DURATION", gridX2, gridY1);
        doc.setTextColor(darkColor);
        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.text("See Itinerary", gridX2, gridY1 + 6);

        // Route
        doc.setTextColor("#999999");
        doc.setFontSize(8);
        doc.text("PORT OF DEPARTURE", gridX1, gridY2);
        doc.setTextColor(darkColor);
        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.text(booking.itineraryId, gridX1, gridY2 + 6);

        // Status
        doc.setTextColor("#999999");
        doc.setFontSize(8);
        doc.text("BOOKING STATUS", gridX2, gridY2);
        doc.setTextColor(darkColor);
        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.text(booking.bookingStatus, gridX2, gridY2 + 6);

        // Total Price (Subtle Footer)
        doc.setFillColor("#fdfbf7");
        doc.rect(70, 115, 125, 15, 'F');
        doc.setTextColor(darkColor);
        doc.setFontSize(10);
        doc.text("PREMIUM FARE PAID:", 75, 125);
        doc.setTextColor(goldColor);
        doc.setFontSize(14);
        doc.text(`${booking.currency || '₹'} ${booking.totalAmount}`, 160, 125);

        doc.save(`BoardingPass-${booking.id}.pdf`);
    };

    // const handleRate = (bookingId: string, rating: number) => {
    //     setRatings(prev => ({ ...prev, [bookingId]: rating }));
    // };

    const formatDate = (dateStr: string) => {
        if (!dateStr) return '';
        // Use the date utility function for consistent formatting
        return formatDateUtil(dateStr);
    };

    return (
        <div className="mb-root">
            <SEO
                title="My Bookings - Crossindia Cruises"
                description="Manage your cruise bookings in one place. View upcoming cruise itineraries, past journey history, booking details, PNR status, cancellation options, and download cruise tickets. Access all your verified cruise bookings with CrossIndia Cruises."
                keywords="my bookings, cruise itinerary, travel history"
                url="/my-bookings"
            />
            <TopBar />
            <Navbar />



            <div className="mb-container">
                <div className="mb-header">
                    <img src={compassImg} alt="" className="mb-header-compass" />
                    <span className="mb-sub-title">Your Journey</span>
                    <h1 className="mb-main-title">My Bookings</h1>
                </div>

                <div className="mb-tabs">
                    <button
                        className={`mb-tab ${activeTab === 'upcoming' ? 'active' : ''}`}
                        onClick={() => setActiveTab('upcoming')}
                    >
                        Upcoming
                    </button>
                    <button
                        className={`mb-tab ${activeTab === 'past' ? 'active' : ''}`}
                        onClick={() => setActiveTab('past')}
                    >
                        Past History
                    </button>
                </div>

                <div className="mb-bookings-list">
                    {(isLoading || authLoading) ? (
                        <div className="mb-loading-state" style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
                            <div className="spinner" style={{ margin: '0 auto 16px' }}></div>
                            <p>Loading your journeys...</p>
                        </div>
                    ) : (
                        <AnimatePresence mode='wait'>
                            {bookings.length > 0 ? (
                                bookings.map((booking: Booking) => (
                                    <motion.div
                                        key={booking.id}
                                        className="mb-booking-card"
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -20 }}
                                        transition={{ duration: 0.3 }}
                                    >
                                        <div className="mb-card-image">
                                            <img
                                                src={itinerariesList.find(it => it.slug === booking.itineraryId)?.image ||
                                                    popularRoutes.find(r => r.name === booking.itineraryName)?.image ||
                                                    defaultCruiseImg}
                                                alt={booking.itineraryName}
                                            />
                                        </div>
                                        <div className="mb-card-content">
                                            <div>
                                                <div className="mb-booking-header">
                                                    <div>
                                                        <h3 className="mb-cruise-name">{booking.itineraryName}</h3>
                                                        <div className="mb-booking-ids">
                                                            {booking.pnr && (
                                                                <span className="mb-booking-pnr">PNR: {booking.pnr}</span>
                                                            )}
                                                            <span className="mb-booking-id">ID: {booking.id.split('-').pop()}</span>
                                                        </div>
                                                    </div>
                                                    <span className={`mb-status ${booking.bookingStatus.toLowerCase()}`}>
                                                        {booking.bookingStatus}
                                                    </span>
                                                </div>

                                                <div className="mb-details-grid">
                                                    <div className="mb-detail-item">
                                                        <span className="mb-detail-label">Journey Date</span>
                                                        <span className="mb-detail-value">{formatDate(booking.journeyDate)}</span>
                                                    </div>
                                                    {/* Duration not stored in booking, could be fetched via itineraryId */}
                                                    <div className="mb-detail-item">
                                                        <span className="mb-detail-label">Passengers</span>
                                                        <span className="mb-detail-value">{booking.totalPassengers} Adults</span>
                                                    </div>
                                                    <div className="mb-detail-item">
                                                        <span className="mb-detail-label">Total Price</span>
                                                        <span className="mb-detail-value">{booking.currency} {booking.totalAmount}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="mb-support-section">
                                                <div className="mb-support-title">
                                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                                                    </svg>
                                                    Support Contact
                                                </div>
                                                <div className="mb-support-grid">
                                                    <div className="mb-contact-item">
                                                        <span className="mb-contact-label">Agent Name</span>
                                                        <span className="mb-contact-link">Crossindia Support</span>
                                                    </div>
                                                    <div className="mb-contact-item">
                                                        <span className="mb-contact-label">Phone</span>
                                                        <a href="tel:+918282906050" className="mb-contact-link">+91 82829 06050</a>
                                                    </div>
                                                    <div className="mb-contact-item">
                                                        <span className="mb-contact-label">Email</span>
                                                        <a href="mailto:info@crossindiacruises.com" className="mb-contact-link">info@crossindiacruises.com</a>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Footer with buttons removed as per request */}
                                        </div>
                                    </motion.div>
                                ))
                            ) : (
                                <motion.div
                                    className="mb-empty-state"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                >
                                    <p className="mb-empty-text">No {activeTab} bookings found.</p>
                                    <Link to="/routes" className="mb-button">Browse Cruises</Link>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    )}
                </div>

                {/* IMMERSIVE REGAL BOARDING TICKET */}
                <AnimatePresence>
                    {selectedBooking && (
                        <>
                            <motion.div
                                className="mb-pass-overlay"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setSelectedBooking(null)}
                            />
                            <div className="mb-pass-wrapper">
                                <motion.div
                                    className="mb-boarding-ticket"
                                    initial={{ y: 50, opacity: 0, rotateX: 15 }}
                                    animate={{ y: 0, opacity: 1, rotateX: 0 }}
                                    exit={{ y: 100, opacity: 0, rotateX: -15 }}
                                    transition={{ type: 'spring', damping: 20, stiffness: 100 }}
                                >
                                    <div className="ticket-body">
                                        {/* TICKET STUB (LEFT) */}
                                        <div className="ticket-stub">
                                            <div className="stub-header">
                                                <span className="stub-label">BOARDING PASS</span>
                                                <div className="stub-serial">
                                                    {selectedBooking.pnr ? `PNR: ${selectedBooking.pnr}` : `#${selectedBooking.id.split('-').pop()}`}
                                                </div>
                                            </div>
                                            <div className="stub-content">
                                                <div className="stub-info">
                                                    <span className="s-tag">GUEST PASS</span>
                                                    <span className="s-val">{selectedBooking.totalPassengers} ADULTS</span>
                                                </div>
                                                <div className="stub-info">
                                                    <span className="s-tag">CABIN CLASS</span>
                                                    <span className="s-val">ROYAL SUITE</span>
                                                </div>
                                                <div className="stub-qr">
                                                    <QrCode size={80} strokeWidth={1} color="#111327" />
                                                </div>
                                            </div>
                                            <div className="stub-footer">
                                                <div className="perforation-line"></div>
                                                <span className="footer-id">{selectedBooking.pnr || selectedBooking.id}</span>
                                            </div>
                                        </div>

                                        {/* MAIN PASS (RIGHT) */}
                                        <div className="ticket-main">
                                            <div className="main-header">
                                                <div className="m-brand">Crossindia Cruises</div>
                                                <div className="m-status">{selectedBooking.bookingStatus}</div>
                                            </div>

                                            <div className="main-content">
                                                <div className="m-title-row">
                                                    <div className="m-title-with-close">
                                                        <div>
                                                            <h2 className="m-cruise-name">{selectedBooking.itineraryName}</h2>
                                                            {selectedBooking.pnr && (
                                                                <div className="m-pnr">PNR: {selectedBooking.pnr}</div>
                                                            )}
                                                        </div>
                                                        <button className="pass-close" onClick={() => setSelectedBooking(null)}>
                                                            <X size={20} />
                                                        </button>
                                                    </div>
                                                    <div className="m-price">{selectedBooking.currency} {selectedBooking.totalAmount}</div>
                                                </div>

                                                <div className="m-details-grid">
                                                    <div className="md-item">
                                                        <Calendar size={14} className="md-icon" />
                                                        <div className="md-text">
                                                            <span className="md-label">DEPARTURE DATE</span>
                                                            <span className="md-val">{selectedBooking.journeyDate}</span>
                                                        </div>
                                                    </div>
                                                    <div className="md-item">
                                                        <Clock size={14} className="md-icon" />
                                                        <div className="md-text">
                                                            <span className="md-label">VOYAGE DURATION</span>
                                                            <span className="md-val">See Itinerary</span>
                                                        </div>
                                                    </div>
                                                    <div className="md-item">
                                                        <MapPin size={14} className="md-icon" />
                                                        <div className="md-text">
                                                            <span className="md-label">DESTINATION PORT</span>
                                                            <span className="md-val">{selectedBooking.itineraryId}</span>
                                                        </div>
                                                    </div>
                                                    <div className="md-item">
                                                        <Users size={14} className="md-icon" />
                                                        <div className="md-text">
                                                            <span className="md-label">AUTHORIZED GUESTS</span>
                                                            <span className="md-val">{selectedBooking.totalPassengers} Travelers</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="m-itinerary-preview">
                                                    <img
                                                        src={selectedItineraryFromApi?.heroImage ||
                                                            itinerariesList.find(it => it.slug === selectedBooking.itineraryId)?.image ||
                                                            popularRoutes.find(r => r.name === selectedBooking.itineraryName)?.image ||
                                                            defaultCruiseImg}
                                                        alt=""
                                                    />
                                                    <div className="img-overlay">
                                                        <Link to={`/itinerary/${selectedBooking.itineraryId}`} className="preview-link">
                                                            VIEW FULL ITINERARY <ExternalLink size={14} />
                                                        </Link>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="main-actions">
                                                <button
                                                    onClick={() => handleDownloadReceipt(selectedBooking)}
                                                    className="t-btn-secondary"
                                                >
                                                    <Download size={16} /> DOWNLOAD E-RECEIPT
                                                </button>
                                                <button
                                                    onClick={() => handlePrintTicket(selectedBooking)}
                                                    className="t-btn-primary"
                                                >
                                                    PRINT BOARDING PASS
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Skeuomorphic corner notches */}
                                    <div className="notch top-left"></div>
                                    <div className="notch top-right"></div>
                                    <div className="notch bottom-left"></div>
                                    <div className="notch bottom-right"></div>
                                </motion.div>
                            </div>
                        </>
                    )}
                </AnimatePresence>

                {/* Cancel Booking Modal */}
                <AnimatePresence>
                    {showCancelModal && bookingToCancel && (
                        <>
                            <motion.div
                                className="mb-pass-overlay"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={closeCancelModal}
                            />
                            <div className="mb-pass-wrapper">
                                <motion.div
                                    className="cancel-modal"
                                    initial={{ y: 50, opacity: 0, scale: 0.9 }}
                                    animate={{ y: 0, opacity: 1, scale: 1 }}
                                    exit={{ y: 100, opacity: 0, scale: 0.9 }}
                                    transition={{ type: 'spring', damping: 20, stiffness: 100 }}
                                >
                                    <div className="cancel-modal-header">
                                        <div className="cancel-icon">
                                            <AlertTriangle size={24} />
                                        </div>
                                        <h3>Cancel Booking</h3>
                                        <button className="modal-close" onClick={closeCancelModal}>
                                            <X size={20} />
                                        </button>
                                    </div>

                                    <div className="cancel-modal-content">
                                        <div className="booking-summary">
                                            <h4>{bookingToCancel.itineraryName}</h4>
                                            <p>Journey Date: {bookingToCancel.journeyDate}</p>
                                            <p>Booking ID: {bookingToCancel.id.split('-').pop()}</p>
                                            <p>Total Amount: {bookingToCancel.currency} {bookingToCancel.totalAmount}</p>
                                        </div>

                                        <div className="cancel-reason">
                                            <label>Reason for cancellation (optional):</label>
                                            <textarea
                                                value={cancelReason}
                                                onChange={(e) => setCancelReason(e.target.value)}
                                                placeholder="Please let us know why you're cancelling..."
                                                rows={3}
                                            />
                                        </div>

                                        <div className="cancel-warning">
                                            <p><strong>Important:</strong> Cancellation policies may apply. Please contact support for refund information.</p>
                                        </div>
                                    </div>

                                    <div className="cancel-modal-actions">
                                        <button
                                            onClick={closeCancelModal}
                                            className="cancel-btn-secondary"
                                            disabled={cancellingBooking === bookingToCancel.id}
                                        >
                                            Keep Booking
                                        </button>
                                        <button
                                            onClick={confirmCancelBooking}
                                            className="cancel-btn-danger"
                                            disabled={cancellingBooking === bookingToCancel.id}
                                        >
                                            {cancellingBooking === bookingToCancel.id ? 'Cancelling...' : 'Cancel Booking'}
                                        </button>
                                    </div>
                                </motion.div>
                            </div>
                        </>
                    )}
                </AnimatePresence>
            </div>
            <div style={{ height: "100px" }}></div>
            <Footer />
        </div>
    );
};

export default MyBookingsPage;
