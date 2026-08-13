import React, { useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Star } from 'lucide-react';
import { TopBar, Navbar, Footer } from '../components';
import SEO from '../components/SEO';
import { useItineraryBySlug } from '../hooks/useItineraries';
import { useAuth } from '../context/AuthContext';
import { bookingService } from '../services/bookingService';
import { imageUploadService } from '../services/imageUploadService';
import { reviewService } from '../services/reviewService';
import type { ItineraryReview } from '../types/review';
import './ItineraryReviewPage.css';

type QuestionKey = 'experience' | 'service' | 'cleanliness' | 'value';

const REVIEW_QUESTIONS: Array<{ key: QuestionKey; label: string }> = [
    { key: 'experience', label: 'How was your overall experience?' },
    { key: 'service', label: 'How would you rate the crew and hospitality?' },
    { key: 'cleanliness', label: 'How clean and comfortable was the cruise?' },
    { key: 'value', label: 'Was the trip worth the price?' }
];

const ItineraryReviewPage: React.FC = () => {
    const { id: slug } = useParams<{ id: string }>();
    const { data, loading, error } = useItineraryBySlug(slug);
    const { user, loading: authLoading } = useAuth();
    const location = useLocation();
    const [isReviewEligible, setIsReviewEligible] = useState<boolean | null>(null);
    const [existingReview, setExistingReview] = useState<ItineraryReview | null>(null);
    const [overallRating, setOverallRating] = useState<number>(0);
    const [hoverRating, setHoverRating] = useState<number>(0);
    const [answers, setAnswers] = useState<Record<QuestionKey, number>>({
        experience: 0,
        service: 0,
        cleanliness: 0,
        value: 0
    });
    const [reviewText, setReviewText] = useState('');
    const [travelerName, setTravelerName] = useState('');
    const [reviewImages, setReviewImages] = useState<File[]>([]);
    const [reviewImageNames, setReviewImageNames] = useState<string[]>([]);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const seoTitle = useMemo(() => {
        if (!data?.name) return 'Add Review | CrossIndia Cruises';
        return `Review ${data.name} | CrossIndia Cruises`;
    }, [data?.name]);

    React.useEffect(() => {
        const checkEligibility = async () => {
            if (authLoading) return;
            if (!user || !slug) {
                setIsReviewEligible(false);
                return;
            }

            const { data: bookings } = await bookingService.getByUser();
            const normalizedSlug = slug.trim().toLowerCase();
            const eligible = (bookings || []).some((booking) => {
                const bookingItinerary = (booking.itineraryId || '').trim().toLowerCase();
                const validStatus = booking.bookingStatus === 'confirmed' || booking.bookingStatus === 'completed';
                const paidOrConfirmed = booking.paymentStatus === 'paid' || validStatus;
                const notCancelled = booking.bookingStatus !== 'cancelled';
                return bookingItinerary === normalizedSlug && paidOrConfirmed && notCancelled;
            });
            setIsReviewEligible(eligible);
        };

        checkEligibility();
    }, [user, authLoading, slug]);

    React.useEffect(() => {
        const checkExisting = async () => {
            if (authLoading || !user || !slug) return;
            const { data, error } = await reviewService.getMyReviewByItinerarySlug(slug);
            if (error) {
                // Don't block the form if fetch fails; allow user to attempt submit and backend will enforce uniqueness.
                console.warn('[ItineraryReviewPage] Failed to fetch existing review:', error);
                return;
            }
            setExistingReview(data);
        };

        // Only check after we know eligibility so we don't waste calls.
        if (isReviewEligible === true) {
            checkExisting();
        }
    }, [authLoading, user, slug, isReviewEligible]);

    const canSubmit = overallRating > 0
        && REVIEW_QUESTIONS.every((q) => answers[q.key] > 0)
        && reviewText.trim().length >= 20
        && travelerName.trim().length >= 2;

    const handleQuestionChange = (key: QuestionKey, value: number) => {
        setAnswers((prev) => ({ ...prev, [key]: value }));
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!data?.slug || !canSubmit) return;

        setIsSubmitting(true);
        setSubmitError(null);
        try {
            let imageUrls: string[] = [];
            if (reviewImages.length > 0) {
                const { urls, error: uploadError } = await imageUploadService.uploadMany(reviewImages, 'reviews');
                if (uploadError) {
                    setSubmitError(uploadError);
                    setIsSubmitting(false);
                    return;
                }
                imageUrls = urls;
            }

            const { error: reviewError } = await reviewService.create({
                itinerarySlug: data.slug,
                itineraryName: data.name,
                travelerName: travelerName.trim(),
                overallRating,
                experienceRating: answers.experience,
                serviceRating: answers.service,
                cleanlinessRating: answers.cleanliness,
                valueRating: answers.value,
                reviewText: reviewText.trim(),
                imageUrls,
            });

            if (reviewError) {
                setSubmitError(reviewError);
                setIsSubmitting(false);
                return;
            }

            setSubmitted(true);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0) {
            setReviewImages([]);
            setReviewImageNames([]);
            return;
        }
        const selectedFiles = Array.from(files);
        setReviewImages(selectedFiles);
        setReviewImageNames(selectedFiles.map((file) => file.name));
    };

    if (loading) {
        return (
            <div className="review-page-loading">
                <Navbar />
                <div className="review-page-loader-content">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mx-auto mb-4" />
                    <p>Loading itinerary review page...</p>
                </div>
                <Footer />
            </div>
        );
    }

    if (authLoading || isReviewEligible === null) {
        return (
            <div className="review-page-loading">
                <Navbar />
                <div className="review-page-loader-content">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mx-auto mb-4" />
                    <p>Checking your booking access...</p>
                </div>
                <Footer />
            </div>
        );
    }

    if (!user || !isReviewEligible) {
        const returnUrl = `${location.pathname}${location.search}`;
        return (
            <>
                <SEO title="Review Access Restricted" description="Only customers who purchased this itinerary can submit a review." url="/my-bookings" noindex />
                <TopBar />
                <Navbar />
                <div className="review-page-error">
                    <h1>Review access restricted</h1>
                    <p>Only customers who purchased this itinerary can submit a review.</p>
                    {!user ? (
                        <Link
                            to={`/login?returnUrl=${encodeURIComponent(returnUrl)}`}
                            className="review-login-btn"
                        >
                            Login to continue
                        </Link>
                    ) : (
                        <Link to="/my-bookings">Go to My Bookings</Link>
                    )}
                </div>
                <Footer />
            </>
        );
    }

    if (error || !data) {
        return (
            <>
                <SEO title="Review Page Not Found" description="The requested itinerary review page is unavailable." url="/browse" noindex />
                <Navbar />
                <div className="review-page-error">
                    <h1>{error || 'Itinerary not found'}</h1>
                    <Link to="/browse">Back to itineraries</Link>
                </div>
                <Footer />
            </>
        );
    }

    return (
        <div className="itinerary-review-page">
            <SEO
                title={seoTitle}
                description={`Share your feedback for ${data.name}. Rate your experience and help other travelers choose the right itinerary.`}
                url={`/itinerary/${data.slug}/review`}
                noindex
            />
            <TopBar />
            <Navbar />

            <section className="review-hero">
                <div className="review-hero-inner">
                    <div className="review-eyebrow">Guest Feedback</div>
                    <h1>Review: {data.name}</h1>
                    <p>Tell us about your experience and rate this itinerary.</p>
                </div>
            </section>

            <section className="review-form-section">
                <div className="review-form-card">
                    {submitted ? (
                        <div className="review-success">
                            <h2>Thank you for your review</h2>
                            <p>Your feedback has been saved and will help future travelers.</p>
                            <Link to={`/itinerary/${data.slug}`} className="review-back-link">
                                Back to itinerary
                            </Link>
                        </div>
                    ) : (
                        existingReview ? (
                            <div className="review-success">
                                <h2>You already reviewed this itinerary</h2>
                                <p>Thanks for your feedback. Your review is already saved.</p>
                                <Link to={`/itinerary/${data.slug}`} className="review-back-link">
                                    Back to itinerary
                                </Link>
                            </div>
                        ) : (
                        <form onSubmit={handleSubmit} className="review-form">
                            <div className="review-form-group">
                                <label htmlFor="travelerName">Your name</label>
                                <input
                                    id="travelerName"
                                    type="text"
                                    value={travelerName}
                                    onChange={(e) => setTravelerName(e.target.value)}
                                    placeholder="Enter your name"
                                    required
                                />
                            </div>

                            <div className="review-form-group">
                                <label>Rate this itinerary (Overall)</label>
                                <div className="star-rating-row">
                                    {[1, 2, 3, 4, 5].map((star) => {
                                        const active = (hoverRating || overallRating) >= star;
                                        return (
                                            <button
                                                key={star}
                                                type="button"
                                                className={`star-btn ${active ? 'active' : ''}`}
                                                onMouseEnter={() => setHoverRating(star)}
                                                onMouseLeave={() => setHoverRating(0)}
                                                onClick={() => setOverallRating(star)}
                                                aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                                            >
                                                <Star size={22} fill={active ? 'currentColor' : 'none'} />
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="review-questions">
                                {REVIEW_QUESTIONS.map((q) => (
                                    <div className="review-question-item" key={q.key}>
                                        <label>{q.label}</label>
                                        <div className="review-score-options">
                                            {[1, 2, 3, 4, 5].map((score) => (
                                                <button
                                                    key={`${q.key}-${score}`}
                                                    type="button"
                                                    className={`score-btn ${answers[q.key] === score ? 'selected' : ''}`}
                                                    onClick={() => handleQuestionChange(q.key, score)}
                                                >
                                                    {score}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="review-form-group">
                                <label htmlFor="reviewText">Write your experience</label>
                                <textarea
                                    id="reviewText"
                                    value={reviewText}
                                    onChange={(e) => setReviewText(e.target.value)}
                                    placeholder="Share what you liked and what can be improved..."
                                    rows={6}
                                    required
                                />
                            </div>

                            <div className="review-form-group">
                                <label htmlFor="reviewImages">Add images (optional)</label>
                                <input
                                    id="reviewImages"
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    onChange={handleImageChange}
                                />
                                {reviewImageNames.length > 0 && (
                                    <p className="review-image-note">
                                        {reviewImageNames.length} image(s) selected: {reviewImageNames.join(', ')}
                                    </p>
                                )}
                            </div>

                            {submitError && <p className="review-submit-error">{submitError}</p>}

                            <button type="submit" className="submit-review-btn" disabled={!canSubmit || isSubmitting}>
                                {isSubmitting ? 'Submitting...' : 'Submit Review'}
                            </button>
                        </form>
                        )
                    )}
                </div>
            </section>
            <Footer />
        </div>
    );
};

export default ItineraryReviewPage;
