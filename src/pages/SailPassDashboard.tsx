import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, type Variants } from 'framer-motion';
import { ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import { TopBar, Navbar, Footer, SailPassLoader } from '../components';
import SEO from '../components/SEO';
import { useAuth } from '../context/AuthContext';
import { sailpassService } from '../services/sailpassService';
import { nmService } from '../services/nmService';
import type { NMTransaction, NMRedemption } from '../services/nmService';
import type { SailPassMembership } from '../types/sailpass';
import type { Booking } from '../types/booking';
import { bookingService } from '../services/bookingService';
import welcomeCardImg from '../assets/WelcomeCard/Welcome card.png';
import './SailPassDashboard.css';

const MIN_REDEEM = 1000;

const fadeUp: Variants = {
    hidden: { opacity: 0, y: 28 },
    visible: (i = 0) => ({
        opacity: 1, y: 0,
        transition: { duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }
    })
};

function fmt(d: string) {
    return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function currency(n: number) {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
}

const statusLabel: Record<string, string> = {
    confirmed: 'Confirmed',
    completed: 'Completed',
    cancelled: 'Cancelled',
    pending: 'Pending',
};

const SailPassDashboard: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useAuth();

    const [membership, setMembership] = useState<SailPassMembership | null>(null);
    const [nmBalance, setNmBalance] = useState(0);
    const [expiringSoon, setExpiringSoon] = useState<{ miles: number; expiresAt: string } | null>(null);
    const [earnHistory, setEarnHistory] = useState<NMTransaction[]>([]);
    const [redemptionHistory, setRedemptionHistory] = useState<NMRedemption[]>([]);
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [isPreloading, setIsPreloading] = useState(true);
    const [showEarn, setShowEarn] = useState(true);
    const [showRedeem, setShowRedeem] = useState(false);
    const bonusChecked = useRef(false); // prevents double-credit in React Strict Mode
    // const [redeemLoading, setRedeemLoading] = useState(false);
    // const [redeemMsg, setRedeemMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const loadAll = useCallback(async () => {
        if (!user?.id) return;
        try {
            const memberResult = await sailpassService.getMembership(user.id);
            if (memberResult.data) {
                setMembership(memberResult.data);
                
                // Clear legacy localStorage flag if present
                if (window.localStorage.getItem('pending_sailpass_bonus') === 'true') {
                    window.localStorage.removeItem('pending_sailpass_bonus');
                }

                // For Signature members: ensure exactly one 500 NM signup bonus exists in the DB.
                // Guard with a ref to prevent React Strict Mode from running this twice.
                if (memberResult.data.tier === 'signature' && !bonusChecked.current) {
                    bonusChecked.current = true;

                    const existingHistory = await nmService.getEarnHistory(user.id);
                    const bonusEntries = existingHistory.data.filter(
                        t => t.booking_id === null && t.miles > 0 && t.description?.includes('Signup bonus')
                    );

                    if (bonusEntries.length === 0) {
                        // No bonus at all — credit it once
                        await nmService.earnNM({
                            memberId: memberResult.data.id,
                            userId: user.id,
                            bookingId: null,
                            amountPaid: 50000,
                            description: 'Signup bonus: 500 NM credited on successful SailPass Signature activation'
                        });
                    } else if (bonusEntries.length > 1) {
                        // Duplicates in DB — keep the oldest, delete the rest
                        const sorted = [...bonusEntries].sort(
                            (a, b) => new Date(a.earned_at).getTime() - new Date(b.earned_at).getTime()
                        );
                        const idsToDelete = sorted.slice(1).map(t => t.id);
                        await nmService.deleteTransactionsByIds(idsToDelete);
                    }
                    // If exactly 1 — nothing to do ✅
                }

                const [balRes, earnRes, redeemRes, bookRes] = await Promise.all([
                    nmService.getBalance(user.id),
                    nmService.getEarnHistory(user.id),
                    nmService.getRedemptionHistory(user.id),
                    bookingService.getByUser(),
                ]);
                if (balRes.data) { setNmBalance(balRes.data.total); setExpiringSoon(balRes.data.expiringSoon); }
                setEarnHistory(earnRes.data);
                setRedemptionHistory(redeemRes.data);
                setBookings(bookRes.data);
            }
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        if (!user) { navigate('/login'); return; }
        loadAll();
    }, [user, navigate, loadAll]);

    if (loading || isPreloading) {
        return <SailPassLoader onComplete={() => setIsPreloading(false)} memberName={membership?.primaryMember.name} />;
    }

    if (!membership) {
        return (
            <div className="spd-shell">
                <TopBar /><Navbar />
                <div className="spd-no-member">
                    <p className="spd-eyebrow">Membership Hub</p>
                    <h1>No Active Membership</h1>
                    <p>Join SailPass to start earning Nautical Miles on every cruise.</p>
                    <button className="spd-ghost-btn" onClick={() => navigate('/sailpass')}>
                        Explore SailPass <ArrowRight size={16} />
                    </button>
                </div>
                <Footer />
            </div>
        );
    }

    const firstName = membership.primaryMember.name.split(' ')[0];
    const tierName = membership.tier.charAt(0).toUpperCase() + membership.tier.slice(1);
    const nmProgress = Math.min(100, (nmBalance / MIN_REDEEM) * 100);
    const canRedeem = nmBalance >= MIN_REDEEM;

    const familyList = [
        { name: membership.primaryMember.name, role: 'Primary' },
        ...(membership.spouse ? [{ name: membership.spouse.name, role: 'Spouse' }] : []),
        ...membership.children.map(c => ({ name: c.name, role: 'Child' })),
    ];

    return (
        <div className="spd-shell">
            <SEO title={`${tierName} Dashboard – SailPass`} description="Your SailPass Nautical Miles wallet." url="/dashboard/sailpass" />
            <TopBar />
            <Navbar />

            <main className="spd-main-wrap">

                {/* ── HERO HEADER ── */}
                <section className="spd-hero">
                    <div className="spd-hero-inner">
                        <motion.div className="spd-hero-left" initial="hidden" animate="visible" variants={fadeUp} custom={0}>
                            <span className="spd-tier-pill">{tierName} Member</span>
                            <h1 className="spd-hero-name">Welcome {firstName.toUpperCase()}</h1>
                            <p className="spd-hero-validity">Membership valid until {fmt(membership.validUntil)}</p>
                            {expiringSoon && (
                                <div className="spd-expiry-banner">
                                    {expiringSoon.miles} NM expiring {fmt(expiringSoon.expiresAt)} — redeem soon
                                </div>
                            )}
                        </motion.div>
                        <motion.div className="spd-hero-card" initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }}>
                            <div className="hologram-interactive-container">
                                <motion.div className="prism-flare"
                                    initial={{ backgroundPosition: '200% 0%' }}
                                    animate={{ backgroundPosition: '-200% 0%' }}
                                    transition={{ duration: 1.5, delay: 0.5 }}
                                />
                                <div className="card-name-overlay">{membership.primaryMember.name}</div>
                                <div className="card-number-overlay">{membership.memberId}</div>
                                <div className="card-since-overlay"><span className="since-year">{new Date().getFullYear()}</span></div>
                                <img src={welcomeCardImg} alt="SailPass Card" className="sailpass-welcome-static-card" />
                            </div>
                        </motion.div>
                    </div>
                </section>

                {/* ── CONTENT GRID ── */}
                <div className="spd-content">

                    {/* LEFT / MAIN */}
                    <div className="spd-left">

                        {/* NM WALLET */}
                        <motion.div className="spd-card" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0}>
                            <div className="spd-card-label">Nautical Miles Wallet</div>

                            <div className="spd-nm-row">
                                <div className="spd-nm-value">{nmBalance.toLocaleString('en-IN')}</div>
                                <div className="spd-nm-unit">NM</div>
                            </div>
                            <p className="spd-nm-sub">1 NM = ₹1 value · Min. {MIN_REDEEM.toLocaleString()} NM to redeem</p>

                            {/* Progress */}
                            <div className="spd-progress-wrap">
                                <div className="spd-progress-labels">
                                    <span>{nmBalance.toLocaleString()} / {MIN_REDEEM.toLocaleString()} NM</span>
                                    <span>{Math.round(nmProgress)}%</span>
                                </div>
                                <div className="spd-progress-track">
                                    <motion.div
                                        className="spd-progress-bar"
                                        initial={{ width: 0 }}
                                        animate={{ width: `${nmProgress}%` }}
                                        transition={{ duration: 1.4, ease: 'easeOut' }}
                                        style={{ background: canRedeem ? '#16a34a' : undefined }}
                                    />
                                </div>
                            </div>

                            {/* Redeem removed, moved to checkout */}
                            {/* Divider */}
                            <div className="spd-divider" />

                            {/* Earn History */}
                            <button className="spd-toggle" onClick={() => setShowEarn(p => !p)}>
                                <span>Earn History</span>
                                {showEarn ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                            </button>
                            {showEarn && (
                                earnHistory.length === 0
                                    ? <p className="spd-empty">No transactions yet. Book a cruise to start earning.</p>
                                    : (
                                        <table className="spd-table">
                                            <thead>
                                                <tr><th>Date</th><th>Description</th><th>Miles</th></tr>
                                            </thead>
                                            <tbody>
                                                {earnHistory.map(t => (
                                                    <tr key={t.id} className={t.miles < 0 ? 'spd-tr--neg' : 'spd-tr--pos'}>
                                                        <td>{fmt(t.earned_at)}</td>
                                                        <td>
                                                            <span className="spd-td-desc">{t.description || '—'}</span>
                                                            {t.expires_at && t.miles > 0 && (
                                                                <span className="spd-td-expiry">Exp. {fmt(t.expires_at)}</span>
                                                            )}
                                                        </td>
                                                        <td className="spd-td-miles">{t.miles > 0 ? '+' : ''}{t.miles} NM</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    )
                            )}

                            <div className="spd-divider" />

                            {/* Redemption History */}
                            <button className="spd-toggle" onClick={() => setShowRedeem(p => !p)}>
                                <span>Redemption History</span>
                                {showRedeem ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                            </button>
                            {showRedeem && (
                                redemptionHistory.length === 0
                                    ? <p className="spd-empty">No redemptions yet.</p>
                                    : (
                                        <table className="spd-table">
                                            <thead>
                                                <tr><th>Date</th><th>Miles Redeemed</th><th>Applied To</th></tr>
                                            </thead>
                                            <tbody>
                                                {redemptionHistory.map(r => (
                                                    <tr key={r.id}>
                                                        <td>{fmt(r.redeemed_at)}</td>
                                                        <td className="spd-td-miles spd-td-miles--neg">−{r.miles_redeemed} NM</td>
                                                        <td>{r.discount_value ? `${currency(r.discount_value)} discount` : '—'}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    )
                            )}
                        </motion.div>

                        {/* MY BOOKINGS */}
                        <motion.div className="spd-card" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={1}>
                            <div className="spd-card-label">My Bookings</div>
                            {bookings.length === 0 ? (
                                <div className="spd-bookings-empty">
                                    <p>No voyages recorded yet.</p>
                                    <button className="spd-ghost-btn" onClick={() => navigate('/browse')}>
                                        Browse Cruises <ArrowRight size={14} />
                                    </button>
                                </div>
                            ) : (
                                <div className="spd-bookings-list">
                                    {bookings.map(b => {
                                        const nm = nmService.calculateNM(b.totalAmount);
                                        const isCancelled = b.bookingStatus === 'cancelled';
                                        return (
                                            <div key={b.id} className="spd-booking-row">
                                                <div className="spd-booking-meta">
                                                    <span className="spd-booking-name">{b.itineraryName}</span>
                                                    <span className="spd-booking-date">
                                                        {b.journeyDate ? fmt(b.journeyDate) : fmt(b.createdAt)}
                                                        &ensp;·&ensp;Ref: {(b.bookingReference || b.id).slice(0, 10).toUpperCase()}
                                                    </span>
                                                </div>
                                                <div className="spd-booking-right">
                                                    <span className="spd-booking-amount">{currency(b.totalAmount)}</span>
                                                    <span className={`spd-status spd-status--${b.bookingStatus}`}>
                                                        {statusLabel[b.bookingStatus] ?? b.bookingStatus}
                                                    </span>
                                                    <span className={`spd-booking-nm ${isCancelled ? 'spd-booking-nm--neg' : ''}`}>
                                                        {isCancelled ? `−${nm} NM reversed` : `+${nm} NM`}
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </motion.div>
                    </div>

                    {/* RIGHT / SIDEBAR */}
                    <aside className="spd-right">

                        {/* MEMBERSHIP INFO */}
                        <motion.div className="spd-card spd-card--sm" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0}>
                            <div className="spd-card-label">Membership</div>
                            <div className="spd-info-row"><span>ID</span><span className="mono">{membership.memberId}</span></div>
                            <div className="spd-info-row"><span>Tier</span><span>{tierName}</span></div>
                            <div className="spd-info-row"><span>Status</span><span className="spd-active-dot">Active</span></div>
                            <div className="spd-info-row"><span>Expires</span><span>{fmt(membership.validUntil)}</span></div>
                        </motion.div>

                        {/* FAMILY */}
                        <motion.div className="spd-card spd-card--sm" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={1}>
                            <div className="spd-card-label">Family Circle</div>
                            <div className="spd-family-list">
                                {familyList.map((m, i) => (
                                    <div key={i} className="spd-family-row">
                                        <div className="spd-avatar">{m.name.charAt(0).toUpperCase()}</div>
                                        <div>
                                            <span className="spd-family-name">{m.name}</span>
                                            <span className="spd-family-role">{m.role}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <button className="spd-text-btn" onClick={() => navigate('/profile')}>Manage Members</button>
                        </motion.div>

                        {/* NM RULES */}
                        <motion.div className="spd-card spd-card--sm spd-card--rules" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={2}>
                            <div className="spd-card-label">NM Rules</div>
                            <ul className="spd-rules">
                                <li><span className="spd-rule-dot" />1 NM per ₹100 spent</li>
                                <li><span className="spd-rule-dot" />Minimum 1,000 NM to redeem</li>
                                <li><span className="spd-rule-dot" />Expires 24 months after earning</li>
                                <li><span className="spd-rule-dot" />Cancelled bookings reverse NM</li>
                            </ul>
                        </motion.div>

                        {/* QUICK LINKS */}
                        <motion.div className="spd-card spd-card--sm" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={3}>
                            <div className="spd-card-label">Quick Links</div>
                            <div className="spd-links">
                                <button className="spd-link-btn" onClick={() => navigate('/my-bookings')}>Booking Vouchers</button>
                                <button className="spd-link-btn" onClick={() => navigate('/profile')}>Update Profile</button>
                                <button className="spd-link-btn" onClick={() => navigate('/my-bookings')}>Billing History</button>
                                <button
                                    className="spd-link-btn spd-link-btn--concierge"
                                    onClick={() => window.open('https://wa.me/919999999999', '_blank')}
                                >
                                    Contact Concierge
                                </button>
                            </div>
                        </motion.div>
                    </aside>
                </div>

                {/* ── BOTTOM STRIP ── */}
                <motion.div className="spd-strip" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
                    <div className="spd-strip-inner">
                        <div>
                            <h3>Ready for your next voyage?</h3>
                            <p>Every ₹100 spent earns 1 Nautical Mile.</p>
                        </div>
                        <button className="spd-strip-btn" onClick={() => navigate('/browse')}>
                            Book a Cruise <ArrowRight size={16} />
                        </button>
                    </div>
                </motion.div>
            </main>

            <Footer />
        </div>
    );
};

export default SailPassDashboard;
