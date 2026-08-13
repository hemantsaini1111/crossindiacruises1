import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    CheckCircle2,
    Loader2,
    Ship,
    CreditCard,
    ChevronRight,
    ArrowLeft,
    Calendar,
    Users,
    Anchor,
    Clock,
} from 'lucide-react';

import type { Booking } from '../types/booking';
import { bookingService } from '../services/bookingService';
import { popularRoutes } from '../data/routeData';
import { useItineraryBySlug } from '../hooks/useItineraries';
import SEO from '../components/SEO';
import logo from '../assets/logo.png';
import compass_sketch from '../assets/compass_sketch.png';
import sailboat_sketch from '../assets/sailboat_sketch.png';
import './OrderConfirmation.css';

const OrderConfirmationPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const location = useLocation();

    const [booking, setBooking] = useState<Booking | null>(location.state?.booking || null);
    const [loading, setLoading] = useState(!location.state?.booking);
    const [error, setError] = useState<string | null>(null);

    const { data: apiItinerary } = useItineraryBySlug(booking?.itineraryId ?? null);
    const specificItinerary = apiItinerary ?? null;
    const fallbackRoute = popularRoutes.find(r => r.name === booking?.itineraryName);
    const displayImage = specificItinerary?.heroImage || fallbackRoute?.image;

    useEffect(() => {
        if (booking) return;
        if (!id) {
            navigate('/');
            return;
        }

        const fetchBooking = async () => {
            try {
                await new Promise(resolve => setTimeout(resolve, 800));
                const { data, error } = await bookingService.getById(id);
                if (error || !data) {
                    setError("Order details not found.");
                } else {
                    setBooking(data);
                }
            } catch {
                setError('Network error. Check your connection.');
            } finally {
                setLoading(false);
            }
        };

        fetchBooking();
    }, [id, navigate, booking]);

    if (loading) {
        return (
            <div className="oc-loading-screen">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col items-center gap-6"
                >
                    <div className="oc-loader-orbit">
                        <Loader2 className="animate-spin text-[#3c7a71]" size={32} />
                    </div>
                    <div className="text-center">
                        <h3 className="text-sm font-bold tracking-widest uppercase text-gray-800">Finalizing Voyage</h3>
                        <p className="text-[10px] text-gray-400 mt-2 uppercase tracking-widest">Validating Manifest & Security Clearance</p>
                    </div>
                </motion.div>
            </div>
        );
    }

    if (error || !booking) {
        return (
            <div className="oc-error-screen">
                <div className="oc-error-card">
                    <div className="oc-error-icon">
                        <Ship size={24} />
                    </div>
                    <h2 className="text-xl font-bold mb-2">Voyage Not Found</h2>
                    <p className="text-sm text-gray-500 mb-8 leading-relaxed">
                        {error || "We couldn't retrieve your voyage details. It may still be syncing with our maritime logs."}
                    </p>
                    <Link to="/" className="oc-btn-primary w-full">Back to Shore</Link>
                </div>
            </div>
        );
    }

    const isPayAtDock = booking.paymentMethod !== 'online';
    const isEnquiry = booking.bookingKind === 'enquiry';
    const fallbackRef = (booking.bookingReference && booking.bookingReference !== booking.id)
        ? booking.bookingReference
        : `#${booking.id.split('-').pop()?.toUpperCase()}`;
    const pnr = booking.pnr || fallbackRef;

    return (
        <div className="oc-page-root">
            <SEO
                title={`Confirmed - ${pnr}`}
                description={`Your cruise booking is confirmed with PNR ${pnr}. Download cruise tickets, view itinerary details, passenger information, and booking summary. CrossIndia Cruises.`}
            />

            <nav className="oc-header-nav">
                <button onClick={() => navigate(-1)} className="oc-back-pill">
                    <ArrowLeft size={16} />
                    <span>EXIT TO DASHBOARD</span>
                </button>
                <div className="oc-nav-logo">
                    <img src={logo} alt="Crossindia Cruises Logo" className="oc-logo-img" />
                    <span>Crossindia Cruises</span>
                </div>
            </nav>
            {/* Decorative Nautical Sketches */}
            <img src={compass_sketch} className="oc-sketch-top-left" alt="" />
            <img src={sailboat_sketch} className="oc-sketch-bottom-right" alt="" />
            <main className="oc-main-content">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="oc-confirmation-wrapper"
                >
                    {/* LEFT SIDE: THE BOARDING PASS */}
                    <div className="oc-boarding-card">
                        <div className="oc-card-visual">
                            <img src={displayImage || "https://images.unsplash.com/photo-1548574505-5e239809ee19?q=80&w=2000&auto=format&fit=crop"} alt="Voyage Cover" />
                            <div className="oc-visual-overlay">
                                <div className="oc-success-banner">
                                    <CheckCircle2 size={16} />
                                    <span>{isEnquiry ? 'REQUEST RECEIVED' : 'BOOKING CONFIRMED'}</span>
                                </div>
                            </div>
                        </div>

                        <div className="oc-card-body">
                            <div className="oc-body-header">
                                <div className="oc-itinerary-meta">
                                    <span className="oc-meta-tag">EXPEDITION MANIFEST</span>
                                    <h1 className="oc-voyage-title">{booking.itineraryName}</h1>
                                </div>
                                <div className="oc-ref-badge">
                                    <label>PNR</label>
                                    <strong>{pnr}</strong>
                                </div>
                            </div>

                            <div className="oc-info-grid">
                                <div className="oc-info-item">
                                    <div className="oc-info-icon"><Calendar size={18} /></div>
                                    <div className="oc-info-content">
                                        <label>Departure Date</label>
                                        <span>{booking.journeyDate}</span>
                                    </div>
                                </div>
                                <div className="oc-info-item">
                                    <div className="oc-info-icon"><Users size={18} /></div>
                                    <div className="oc-info-content">
                                        <label>Guest Manifest</label>
                                        <span>{booking.totalPassengers} {booking.totalPassengers === 1 ? 'Passenger' : 'Passengers'}</span>
                                    </div>
                                </div>
                                <div className="oc-info-item">
                                    <div className="oc-info-icon"><Anchor size={18} /></div>
                                    <div className="oc-info-content">
                                        <label>Check-in Port</label>
                                        <span>{booking.itineraryId.replace(/-/g, ' ').toUpperCase()}</span>
                                    </div>
                                </div>
                                <div className="oc-info-item">
                                    <div className="oc-info-icon"><Clock size={18} /></div>
                                    <div className="oc-info-content">
                                        <label>Boarding Time</label>
                                        <span>{(() => {
                                            if (!specificItinerary || !specificItinerary.itineraries) return "09:00 AM (Sharp)";
                                            const firstVersion = Object.values(specificItinerary.itineraries)[0];
                                            if (!firstVersion || !firstVersion[0]) return "09:00 AM (Sharp)";
                                            const day1 = firstVersion[0];
                                            const boardingEvent = day1.events.find(e =>
                                                /boarding|departure|meet/i.test(e.title)
                                            );
                                            return boardingEvent ? `${boardingEvent.time} (Sharp)` : `${day1.events[0]?.time || "09:00 AM"} (Sharp)`;
                                        })()}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="oc-manifest-disclaimer">
                                {isEnquiry ? (
                                    <p>
                                        Thank you for your request. Our team will contact you within <strong>24 hours</strong> to confirm availability.
                                        If we can accommodate your dates, payment will be collected at the dock before boarding.
                                    </p>
                                ) : (
                                    <p>Please present this digital confirmation for boarding. Arrival is required 30 minutes before the scheduled departure.</p>
                                )}
                            </div>

                            <div className="oc-action-row">
                                <Link to="/my-bookings" className="oc-btn-main">
                                    MANAGE BOOKING <ChevronRight size={16} />
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT SIDE: SUMMARY & NEXT STEPS */}
                    <aside className="oc-summary-sidebar">
                        <div className="oc-fare-summary-card">
                            <h3>Fare Settlement</h3>
                            <div className="oc-fare-rows">
                                <div className="oc-fare-row">
                                    <span>{isPayAtDock ? 'Due at Dock' : 'Settled Online'}</span>
                                    <span className={isPayAtDock ? 'oc-status-pending' : 'oc-status-paid'}>
                                        {booking.currency} {booking.totalAmount.toLocaleString()}
                                    </span>
                                </div>
                                {booking.firstBookingDiscountAmount ? (
                                    <div className="oc-fare-row" style={{ color: '#059669', fontSize: '12px', fontWeight: 600 }}>
                                        <span>First Voyage Discount (-10%)</span>
                                        <span>-{booking.currency} {booking.firstBookingDiscountAmount.toLocaleString()}</span>
                                    </div>
                                ) : null}
                                <div className="oc-fare-row total">
                                    <span>Total Amount</span>
                                    <span>{booking.currency} {booking.totalAmount.toLocaleString()}</span>
                                </div>
                            </div>

                            {isPayAtDock && (
                                <div className="oc-payment-notice">
                                    <div className="oc-notice-icon"><CreditCard size={18} /></div>
                                    <div className="oc-notice-text">
                                        <h4>{isEnquiry ? 'Pay at dock (if confirmed)' : 'Payment Due'}</h4>
                                        <p>
                                            {isEnquiry
                                                ? 'No online payment was taken. If your sailing is confirmed, bring a valid ID and settle the fare at our counter before boarding.'
                                                : 'Please carry a valid ID and settle the amount at our hospitality counter before boarding.'}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="oc-next-steps">
                            <h4>Next Steps</h4>
                            <ul className="oc-steps-list">
                                {/* {isPayAtDock && (
                                    <li>
                                        <div className="oc-step-num">!</div>
                                        <p>Settle your due amount at the terminal hospitality desk.</p>
                                    </li>
                                )} */}
                                <li>
                                    <div className="oc-step-num">1</div>
                                    <p>A confirmation email has been sent to your address.</p>
                                </li>
                                <li>
                                    <div className="oc-step-num">2</div>
                                    <p>Carry your identifying documents (Digital/Physical).</p>
                                </li>
                                <li>
                                    <div className="oc-step-num">3</div>
                                    <p>Reach the boarding point 30 mins prior to sail.</p>
                                </li>
                            </ul>
                        </div>

                        <Link to="/" className="oc-new-booking-btn">Initiate New Voyage</Link>
                    </aside>
                </motion.div>
            </main>

            <footer className="oc-minimal-footer">
                <div className="oc-footer-shield">
                    <Ship size={14} />
                    <span>MARITIME JOURNEY PROTECTED & SECURED</span>
                </div>
            </footer>
        </div>
    );
};

export default OrderConfirmationPage;

