import { useState, useEffect } from 'react';
import { reviewService } from '../services/reviewService';
import type { ItineraryRatingSummary } from '../types/review';

/**
 * Loads approved-review aggregates for many itinerary slugs (one query).
 */
export function useItineraryRatingsMap(slugs: string[]): {
    ratingsBySlug: Record<string, ItineraryRatingSummary>;
    loading: boolean;
    error: string | null;
} {
    const slugsKey = JSON.stringify([...new Set(slugs.map((s) => s.trim()).filter(Boolean))].sort());

    const [ratingsBySlug, setRatingsBySlug] = useState<Record<string, ItineraryRatingSummary>>({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const list: string[] = slugsKey ? JSON.parse(slugsKey) : [];
        if (list.length === 0) {
            setRatingsBySlug({});
            setLoading(false);
            setError(null);
            return;
        }

        let cancelled = false;
        setLoading(true);
        setError(null);

        reviewService.getApprovedRatingSummariesForSlugs(list).then(({ data, error: err }) => {
            if (cancelled) return;
            if (err) {
                setRatingsBySlug({});
                setError(err);
            } else {
                setRatingsBySlug(data || {});
            }
            setLoading(false);
        });

        return () => {
            cancelled = true;
        };
    }, [slugsKey]);

    return { ratingsBySlug, loading, error };
}
