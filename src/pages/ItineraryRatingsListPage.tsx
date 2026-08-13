import React, { useEffect, useState, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronLeft, Loader2 } from 'lucide-react';
import { TopBar, Navbar, Footer } from '../components';
import SEO from '../components/SEO';
import { useItineraryBySlug } from '../hooks/useItineraries';
import { reviewService } from '../services/reviewService';
import type { ItineraryReview } from '../types/review';
import ItineraryRatingBar from '../components/ItineraryRatingBar';
import './ItineraryRatingsListPage.css';

function formatReviewDate(iso: string): string {
    try {
        const d = new Date(iso);
        return d.toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    } catch {
        return '';
    }
}

const ItineraryRatingsListPage: React.FC = () => {
    const { id: slug } = useParams<{ id: string }>();
    const { data: itinerary, loading: itineraryLoading, error: itineraryError } = useItineraryBySlug(slug);
    const [reviews, setReviews] = useState<ItineraryReview[]>([]);
    const [reviewsLoading, setReviewsLoading] = useState(true);
    const [reviewsError, setReviewsError] = useState<string | null>(null);

    useEffect(() => {
        if (!slug?.trim()) {
            setReviews([]);
            setReviewsLoading(false);
            return;
        }

        let cancelled = false;
        setReviewsLoading(true);
        setReviewsError(null);

        reviewService.getApprovedReviewsByItinerarySlug(slug).then(({ data, error }) => {
            if (cancelled) return;
            if (error) {
                setReviews([]);
                setReviewsError(error);
            } else {
                setReviews(data || []);
            }
            setReviewsLoading(false);
        });

        return () => {
            cancelled = true;
        };
    }, [slug]);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [slug]);

    const seoTitle = useMemo(() => {
        if (!itinerary?.name) return 'Guest reviews | CrossIndia Cruises';
        return `Guest reviews — ${itinerary.name} | CrossIndia Cruises`;
    }, [itinerary?.name]);

    if (itineraryLoading) {
        return (
            <div className="itinerary-ratings-list-page">
                <TopBar />
                <Navbar />
                <div className="ratings-list-state ratings-list-state--loading">
                    <Loader2 className="animate-spin ratings-list-spinner" size={40} aria-hidden />
                    <p>Loading…</p>
                </div>
                <Footer />
            </div>
        );
    }

    if (itineraryError || !itinerary || !slug) {
        return (
            <div className="itinerary-ratings-list-page">
                <SEO title="Itinerary not found" description="This itinerary could not be found." url="/browse" noindex />
                <TopBar />
                <Navbar />
                <div className="ratings-list-state ratings-list-state--empty">
                    <p>{itineraryError || 'Itinerary not found.'}</p>
                    <Link to="/browse" className="ratings-list-text-link">Browse itineraries</Link>
                </div>
                <Footer />
            </div>
        );
    }

    return (
        <div className="itinerary-ratings-list-page">
            <SEO
                title={seoTitle}
                description={`Read guest reviews and ratings for ${itinerary.name} at CrossIndia Cruises.`}
                url={`/itinerary/${slug}/ratings`}
            />
            <TopBar />
            <Navbar />

            <header className="ratings-list-hero">
                <div className="ratings-list-hero-inner">
                    <Link to={`/itinerary/${slug}`} className="ratings-list-back">
                        <ChevronLeft size={18} aria-hidden />
                        Back to itinerary
                    </Link>
                    <p className="ratings-list-eyebrow">Guest reviews</p>
                    <h1 className="ratings-list-title">{itinerary.name}</h1>
                    <p className="ratings-list-sub">{itinerary.subtitle}</p>
                </div>
            </header>

            <main className="ratings-list-main">
                {reviewsLoading ? (
                    <div className="ratings-list-state ratings-list-state--loading">
                        <Loader2 className="animate-spin ratings-list-spinner" size={36} aria-hidden />
                        <p>Loading reviews…</p>
                    </div>
                ) : reviewsError ? (
                    <p className="ratings-list-error">{reviewsError}</p>
                ) : reviews.length === 0 ? (
                    <div className="ratings-list-state ratings-list-state--empty">
                        <p>There are no published reviews for this itinerary yet.</p>
                        <Link to={`/itinerary/${slug}`} className="ratings-list-text-link">
                            Return to itinerary
                        </Link>
                    </div>
                ) : (
                    <ul className="ratings-list">
                        {reviews.map((review) => (
                            <li key={review.id} className="ratings-list-card">
                                <div className="ratings-list-card-head">
                                    <div>
                                        <span className="ratings-list-name">{review.travelerName || 'Guest'}</span>
                                        <span className="ratings-list-date">{formatReviewDate(review.createdAt)}</span>
                                    </div>
                                    <ItineraryRatingBar
                                        rating={review.overallRating}
                                        reviewCount={0}
                                        compact
                                    />
                                </div>
                                <div className="ratings-list-breakdown">
                                    <span>Experience {review.experienceRating}/5</span>
                                    <span>Service {review.serviceRating}/5</span>
                                    <span>Cleanliness {review.cleanlinessRating}/5</span>
                                    <span>Value {review.valueRating}/5</span>
                                </div>
                                {review.reviewText?.trim() ? (
                                    <p className="ratings-list-text">{review.reviewText}</p>
                                ) : null}
                                {review.imageUrls && review.imageUrls.length > 0 ? (
                                    <div className="ratings-list-images">
                                        {review.imageUrls.map((url, idx) => (
                                            <a
                                                key={`${review.id}-img-${idx}`}
                                                href={url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="ratings-list-image-link"
                                            >
                                                <img src={url} alt="" loading="lazy" />
                                            </a>
                                        ))}
                                    </div>
                                ) : null}
                            </li>
                        ))}
                    </ul>
                )}
            </main>

            <Footer />
        </div>
    );
};

export default ItineraryRatingsListPage;
