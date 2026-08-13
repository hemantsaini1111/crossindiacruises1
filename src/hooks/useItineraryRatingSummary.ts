import { useState, useEffect } from 'react';
import { reviewService } from '../services/reviewService';
import type { ItineraryRatingSummary } from '../types/review';

export function useItineraryRatingSummary(slug: string | undefined): {
    summary: ItineraryRatingSummary | undefined;
    loading: boolean;
    error: string | null;
} {
    const [summary, setSummary] = useState<ItineraryRatingSummary | undefined>(undefined);
    const [loading, setLoading] = useState(!!slug);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!slug?.trim()) {
            setSummary(undefined);
            setLoading(false);
            setError(null);
            return;
        }

        let cancelled = false;
        setLoading(true);
        setError(null);

        reviewService.getApprovedRatingSummariesForSlugs([slug.trim()]).then(({ data, error: err }) => {
            if (cancelled) return;
            if (err) {
                setSummary(undefined);
                setError(err);
            } else {
                setSummary(data[slug.trim()]);
            }
            setLoading(false);
        });

        return () => {
            cancelled = true;
        };
    }, [slug]);

    return { summary, loading, error };
}
