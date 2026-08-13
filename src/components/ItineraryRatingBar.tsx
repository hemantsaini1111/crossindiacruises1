import React from 'react';
import './ItineraryRatingBar.css';

export type ItineraryRatingBarProps = {
    /** Display value 1–5 (caller should pass default 5 when there are no reviews). */
    rating: number;
    /** If set and > 0, shown next to stars e.g. (4). */
    reviewCount?: number;
    /** Show numeric e.g. 4.8 */
    showNumeric?: boolean;
    compact?: boolean;
    className?: string;
};

const ItineraryRatingBar: React.FC<ItineraryRatingBarProps> = ({
    rating,
    reviewCount = 0,
    showNumeric = true,
    compact = false,
    className = '',
}) => {
    const safe = Math.min(5, Math.max(0, rating));
    const label =
        reviewCount > 0
            ? `${safe.toFixed(1)} out of 5 stars, ${reviewCount} review${reviewCount === 1 ? '' : 's'}`
            : `${safe.toFixed(1)} out of 5 stars`;

    return (
        <div
            className={`itinerary-rating-bar ${compact ? 'itinerary-rating-bar--compact' : ''} ${className}`.trim()}
            role="img"
            aria-label={label}
        >
            <div className="itinerary-rating-bar__stars" aria-hidden>
                {[1, 2, 3, 4, 5].map((i) => {
                    const fill = Math.min(1, Math.max(0, safe - (i - 1)));
                    return (
                        <span key={i} className="itinerary-rating-bar__star-wrap">
                            <span className="itinerary-rating-bar__star itinerary-rating-bar__star--empty">★</span>
                            <span
                                className="itinerary-rating-bar__star itinerary-rating-bar__star--full"
                                style={{ width: `${fill * 100}%` }}
                            >
                                ★
                            </span>
                        </span>
                    );
                })}
            </div>
            {showNumeric && (
                <span className="itinerary-rating-bar__value">{safe.toFixed(1)}</span>
            )}
            {reviewCount > 0 && (
                <span className="itinerary-rating-bar__count">({reviewCount})</span>
            )}
        </div>
    );
};

export default ItineraryRatingBar;
