import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Loader2, Copy, Mail, CalendarDays, Users } from 'lucide-react';
import { supabaseAdmin } from '../lib/supabaseAdmin';
import { reviewService } from '../services/reviewService';
import type { ItineraryReview } from '../types/review';
import './AdminReviewInvitations.css';

type BookingRowLike = {
    id: string;
    itinerary_id: string;
    itinerary_name: string;
    customer_name: string;
    customer_email: string;
    user_id: string | null;
    booking_reference: string;
    created_at: string;
    payment_method: 'online' | 'cash';
    payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
    booking_status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
};

type PendingInviteRow = {
    userId: string;
    bookingId: string;
    itineraryId: string;
    itineraryName: string;
    customerName: string;
    customerEmail: string;
    bookingReference: string;
    bookingCreatedAt: string;
};

const AdminReviewInvitations: React.FC = () => {
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [rows, setRows] = useState<PendingInviteRow[]>([]);
    const [copiedKey, setCopiedKey] = useState<string | null>(null);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                const { data: reviewsData, error: reviewsError } = await reviewService.getAll(supabaseAdmin);
                if (reviewsError) throw new Error(reviewsError);

                const reviews = (reviewsData || []) as ItineraryReview[];
                const reviewedSet = new Set<string>(
                    reviews.map((r) => `${(r.userId || '').trim()}|${(r.itinerarySlug || '').trim().toLowerCase()}`)
                );

                // Load bookings eligible for review (buyer must exist).
                const { data: bookingsData, error: bookingsError } = await supabaseAdmin
                    .from('bookings')
                    .select(
                        'id,itinerary_id,itinerary_name,customer_name,customer_email,user_id,booking_reference,created_at,payment_method,payment_status,booking_status'
                    )
                    .neq('booking_status', 'cancelled')
                    .not('user_id', 'is', null)
                    .order('created_at', { ascending: false })
                    .limit(2500);

                if (bookingsError) throw new Error(bookingsError.message);

                const bookings = (bookingsData || []) as BookingRowLike[];

                const eligibleBookings = bookings
                    .filter((b) => {
                        const validStatus =
                            b.booking_status === 'confirmed' ||
                            b.booking_status === 'completed';

                        const payAtDockPending =
                            b.payment_method === 'cash' &&
                            b.payment_status === 'pending' &&
                            b.booking_status === 'pending';

                        const paidOrConfirmed = b.payment_status === 'paid' || validStatus || payAtDockPending;
                        return paidOrConfirmed && b.booking_status !== 'cancelled';
                    })
                    .map((b) => {
                        const userId = (b.user_id || '').trim();
                        return {
                            userId,
                            bookingId: b.id,
                            itineraryId: b.itinerary_id,
                            itineraryName: b.itinerary_name,
                            customerName: b.customer_name,
                            customerEmail: b.customer_email,
                            bookingReference: b.booking_reference,
                            bookingCreatedAt: b.created_at,
                        } as PendingInviteRow;
                    });

                // Deduplicate: one invitation per user+itinerary (latest booking wins)
                const dedupMap = new Map<string, PendingInviteRow>();
                for (const b of eligibleBookings) {
                    const key = `${b.userId}|${b.itineraryId.trim().toLowerCase()}`;
                    if (!dedupMap.has(key)) {
                        dedupMap.set(key, b);
                    }
                }

                const pending = Array.from(dedupMap.values()).filter((b) => {
                    const reviewedKey = `${b.userId}|${b.itineraryId.trim().toLowerCase()}`;
                    return !reviewedSet.has(reviewedKey);
                });

                setRows(pending);
            } catch (e: any) {
                console.error(e);
                setRows([]);
            } finally {
                setLoading(false);
            }
        };

        load();
    }, []);

    const filteredRows = useMemo(() => {
        const term = searchTerm.trim().toLowerCase();
        if (!term) return rows;
        return rows.filter((r) => {
            return (
                r.customerName.toLowerCase().includes(term) ||
                r.customerEmail.toLowerCase().includes(term) ||
                r.itineraryName.toLowerCase().includes(term) ||
                r.itineraryId.toLowerCase().includes(term) ||
                (r.bookingReference || '').toLowerCase().includes(term)
            );
        });
    }, [rows, searchTerm]);

    const copyLink = async (row: PendingInviteRow) => {
        const link = `${window.location.origin}/itinerary/${row.itineraryId}/review`;
        const key = `${row.userId}|${row.itineraryId}`;

        try {
            await navigator.clipboard.writeText(link);
            setCopiedKey(key);
            setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
        } catch {
            // Fallback for clipboard not permitted
            const textarea = document.createElement('textarea');
            textarea.value = link;
            textarea.style.position = 'fixed';
            textarea.style.left = '-9999px';
            document.body.appendChild(textarea);
            textarea.focus();
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            setCopiedKey(key);
            setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
        }
    };

    return (
        <div className="admin-invites-page">
            <header className="air-header">
                <h1>Review Invitations</h1>
                <p>
                    Customers who bought an itinerary but haven&apos;t submitted a review yet. Copy the link and send it to them.
                </p>
            </header>

            <div className="air-controls">
                <div className="air-search-wrap">
                    <Search size={16} />
                    <input
                        type="text"
                        placeholder="Search by name, email, itinerary, or booking ref..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {loading ? (
                <div className="air-loading">
                    <Loader2 className="animate-spin" size={28} />
                    <p>Loading review invitations...</p>
                </div>
            ) : filteredRows.length === 0 ? (
                <div className="air-empty">
                    <p>No pending reviews found.</p>
                </div>
            ) : (
                <div className="air-table-wrap">
                    <table className="air-table">
                        <thead>
                            <tr>
                                <th>Customer</th>
                                <th>Itinerary</th>
                                <th>Booking</th>
                                <th>Link</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredRows.map((row) => {
                                const key = `${row.userId}|${row.itineraryId}`;
                                const isCopied = copiedKey === key;
                                const linkPath = `/itinerary/${row.itineraryId}/review`;
                                return (
                                    <tr key={`${row.userId}-${row.itineraryId}`}>
                                        <td>
                                            <div className="air-customer">
                                                <div className="air-customer-name">{row.customerName}</div>
                                                <div className="air-customer-meta">
                                                    <Mail size={14} /> {row.customerEmail}
                                                </div>
                                                <div className="air-customer-meta">
                                                    <Users size={14} /> {row.userId}
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="air-itinerary-name">{row.itineraryName}</div>
                                            <div className="air-itinerary-slug">{row.itineraryId}</div>
                                        </td>
                                        <td>
                                            <div className="air-booking-meta">
                                                <div>
                                                    <CalendarDays size={14} />{' '}
                                                    {row.bookingCreatedAt ? new Date(row.bookingCreatedAt).toLocaleDateString('en-IN') : 'N/A'}
                                                </div>
                                                <div>
                                                    Ref: <span className="air-ref">{row.bookingReference || 'N/A'}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="air-invite-actions">
                                                <button className="air-copy-btn" onClick={() => copyLink(row)}>
                                                    <Copy size={14} />
                                                    {isCopied ? 'Copied' : 'Copy Link'}
                                                </button>
                                                <Link to={linkPath} className="air-open-link">
                                                    Open Review Page
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            <div className="admin-invites-note">
                Note: the copied link works after the customer logs in to their account.
            </div>
        </div>
    );
};

export default AdminReviewInvitations;

