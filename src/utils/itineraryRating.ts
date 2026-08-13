import type { ItineraryRatingSummary } from '../types/review';

function hashStringToUint32(input: string): number {
    // Simple deterministic hash (FNV-1a-ish) so we can generate stable fallback ratings.
    let h = 2166136261;
    for (let i = 0; i < input.length; i++) {
        h ^= input.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}

function seededNoReviewRating(seed: string): number {
    // Discrete values to match the UI's 1-decimal display.
    const steps = [4.6, 4.7, 4.8, 4.9];
    const idx = hashStringToUint32(seed.trim().toLowerCase()) % steps.length;
    return steps[idx];
}

/**
 * Display rating for UI.
 * - If there are no approved reviews, return a deterministic pseudo-random value in 4.6–4.9
 *   (seeded by itinerary slug/id) so it doesn't flicker between renders.
 */
export function getDisplayRatingValue(
    summary: ItineraryRatingSummary | undefined,
    seed?: string
): number {
    if (!summary || summary.reviewCount <= 0) {
        if (seed && seed.trim()) return seededNoReviewRating(seed);
        // Fallback (shouldn't happen if callers pass a seed).
        const r = 4.6 + Math.random() * 0.3;
        return Math.min(4.9, Math.max(4.6, Math.round(r * 10) / 10));
    }
    return Math.min(5, Math.max(1, summary.averageRating));
}
