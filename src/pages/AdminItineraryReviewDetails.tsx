import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock3, Loader2, Star } from 'lucide-react';
import { reviewService } from '../services/reviewService';
import { supabaseAdmin } from '../lib/supabaseAdmin';
import type { ItineraryReview } from '../types/review';
import './AdminItineraryReviewDetails.css';

const AdminItineraryReviewDetails: React.FC = () => {
    const { slug } = useParams<{ slug: string }>();
    const [loading, setLoading] = useState(true);
    const [reviews, setReviews] = useState<ItineraryReview[]>([]);
    const [busyReviewId, setBusyReviewId] = useState<string | null>(null);

    const loadReviews = async () => {
        if (!slug) return;
        setLoading(true);
        const { data, error } = await reviewService.getByItinerarySlug(slug, supabaseAdmin);
        if (error) {
            console.error(error);
            setReviews([]);
        } else {
            setReviews(data || []);
        }
        setLoading(false);
    };

    useEffect(() => {
        loadReviews();
    }, [slug]);

    const toggleApproval = async (review: ItineraryReview) => {
        setBusyReviewId(review.id);
        const { error } = await reviewService.updateApproval(review.id, !review.isApproved, supabaseAdmin);
        if (error) {
            console.error(error);
            alert(error);
        } else {
            setReviews((prev) =>
                prev.map((r) => (r.id === review.id ? { ...r, isApproved: !r.isApproved } : r))
            );
        }
        setBusyReviewId(null);
    };

    const itineraryName = reviews[0]?.itineraryName || slug || 'Itinerary';

    return (
        <div className="admin-itinerary-review-details-page">
            <header className="aird-header">
                <Link to="/admin/reviews" className="aird-back-link">
                    <ArrowLeft size={16} />
                    Back to ratings
                </Link>
                <h1>{itineraryName} Reviews</h1>
                <p>All submitted reviews for this itinerary.</p>
            </header>

            {loading ? (
                <div className="aird-loading">
                    <Loader2 className="animate-spin" size={28} />
                    <p>Loading reviews...</p>
                </div>
            ) : reviews.length === 0 ? (
                <div className="aird-empty">
                    <p>No reviews submitted for this itinerary yet.</p>
                </div>
            ) : (
                <div className="aird-list">
                    {reviews.map((review) => (
                        <article key={review.id} className="aird-card">
                            <div className="aird-top-row">
                                <div>
                                    <h3>{review.travelerName}</h3>
                                    <p>{new Date(review.createdAt).toLocaleString('en-IN')}</p>
                                </div>
                                <div className={`aird-status ${review.isApproved ? 'approved' : 'pending'}`}>
                                    {review.isApproved ? <CheckCircle2 size={14} /> : <Clock3 size={14} />}
                                    <span>{review.isApproved ? 'Approved' : 'Pending'}</span>
                                </div>
                            </div>

                            <div className="aird-ratings">
                                <div><strong>Overall:</strong> <Star size={14} /> {review.overallRating}/5</div>
                                <div><strong>Experience:</strong> {review.experienceRating}/5</div>
                                <div><strong>Service:</strong> {review.serviceRating}/5</div>
                                <div><strong>Cleanliness:</strong> {review.cleanlinessRating}/5</div>
                                <div><strong>Value:</strong> {review.valueRating}/5</div>
                            </div>

                            <p className="aird-review-text">{review.reviewText}</p>

                            {review.imageUrls.length > 0 && (
                                <div className="aird-images">
                                    {review.imageUrls.map((url) => (
                                        <a key={url} href={url} target="_blank" rel="noreferrer">
                                            <img src={url} alt="Review upload" />
                                        </a>
                                    ))}
                                </div>
                            )}

                            <div className="aird-actions">
                                <button
                                    onClick={() => toggleApproval(review)}
                                    disabled={busyReviewId === review.id}
                                    className="aird-toggle-btn"
                                >
                                    {busyReviewId === review.id
                                        ? 'Updating...'
                                        : review.isApproved
                                            ? 'Mark as Pending'
                                            : 'Approve Review'}
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
};

export default AdminItineraryReviewDetails;
