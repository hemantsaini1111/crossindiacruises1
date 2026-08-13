import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Star, Loader2, MessageSquare } from 'lucide-react';
import { reviewService } from '../services/reviewService';
import { supabaseAdmin } from '../lib/supabaseAdmin';
import type { ItineraryReview } from '../types/review';
import { useItinerariesList } from '../hooks/useItineraries';
import './AdminItineraryRatings.css';

type ItineraryRatingRow = {
    itinerarySlug: string;
    itineraryName: string;
    totalReviews: number;
    approvedReviews: number;
    pendingReviews: number;
    averageRating: number;
};

const AdminItineraryRatings: React.FC = () => {
    const { items: itineraries } = useItinerariesList();
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [rows, setRows] = useState<ItineraryRatingRow[]>([]);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            const { data, error } = await reviewService.getAll(supabaseAdmin);
            if (error) {
                console.error(error);
                setRows([]);
                setLoading(false);
                return;
            }

            const grouped = new Map<string, { name: string; reviews: ItineraryReview[] }>();
            data.forEach((review) => {
                const key = review.itinerarySlug;
                const current = grouped.get(key);
                if (current) {
                    current.reviews.push(review);
                } else {
                    grouped.set(key, { name: review.itineraryName, reviews: [review] });
                }
            });

            const reviewRows: ItineraryRatingRow[] = Array.from(grouped.entries()).map(([slug, info]) => {
                const total = info.reviews.length;
                const approved = info.reviews.filter((r) => r.isApproved).length;
                const pending = total - approved;
                const avg = total > 0 ? (info.reviews.reduce((sum, r) => sum + r.overallRating, 0) / total) : 0;
                return {
                    itinerarySlug: slug,
                    itineraryName: info.name,
                    totalReviews: total,
                    approvedReviews: approved,
                    pendingReviews: pending,
                    averageRating: Number(avg.toFixed(1)),
                };
            });

            const merged = new Map<string, ItineraryRatingRow>();
            reviewRows.forEach((row) => merged.set(row.itinerarySlug, row));
            itineraries.forEach((itinerary) => {
                if (!merged.has(itinerary.slug)) {
                    merged.set(itinerary.slug, {
                        itinerarySlug: itinerary.slug,
                        itineraryName: itinerary.name,
                        totalReviews: 0,
                        approvedReviews: 0,
                        pendingReviews: 0,
                        averageRating: 0.0,
                    });
                }
            });

            const summaryRows = Array.from(merged.values()).sort((a, b) => b.totalReviews - a.totalReviews);

            setRows(summaryRows);
            setLoading(false);
        };

        load();
    }, [itineraries]);

    const filteredRows = useMemo(() => {
        if (!searchTerm.trim()) return rows;
        const term = searchTerm.toLowerCase();
        return rows.filter((row) =>
            row.itineraryName.toLowerCase().includes(term) ||
            row.itinerarySlug.toLowerCase().includes(term)
        );
    }, [rows, searchTerm]);

    return (
        <div className="admin-itinerary-ratings-page">
            <header className="air-header">
                <h1>Itinerary Ratings</h1>
                <p>View rating summary for each itinerary and inspect all submitted reviews.</p>
            </header>

            <div className="air-controls">
                <div className="air-search-wrap">
                    <Search size={16} />
                    <input
                        type="text"
                        placeholder="Search itinerary name or slug..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {loading ? (
                <div className="air-loading">
                    <Loader2 className="animate-spin" size={28} />
                    <p>Loading itinerary ratings...</p>
                </div>
            ) : filteredRows.length === 0 ? (
                <div className="air-empty">
                    <p>No itinerary reviews found yet.</p>
                </div>
            ) : (
                <div className="air-table-wrap">
                    <table className="air-table">
                        <thead>
                            <tr>
                                <th>Itinerary</th>
                                <th>Average Rating</th>
                                <th>Total Reviews</th>
                                <th>Approved</th>
                                <th>Pending</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredRows.map((row) => (
                                <tr key={row.itinerarySlug}>
                                    <td>
                                        <Link to={`/admin/reviews/${row.itinerarySlug}`} className="air-itinerary-link">
                                            <div className="air-itinerary-name">{row.itineraryName}</div>
                                            <div className="air-itinerary-slug">{row.itinerarySlug}</div>
                                        </Link>
                                    </td>
                                    <td>
                                        <div className="air-rating-cell">
                                            <Star size={14} />
                                            <span>{row.averageRating.toFixed(1)}/5</span>
                                        </div>
                                    </td>
                                    <td>{row.totalReviews}</td>
                                    <td>{row.approvedReviews}</td>
                                    <td>{row.pendingReviews}</td>
                                    <td>
                                        <Link to={`/admin/reviews/${row.itinerarySlug}`} className="air-view-btn">
                                            <MessageSquare size={14} />
                                            View Reviews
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

export default AdminItineraryRatings;
