import type { ItineraryCategory } from '../types/itineraryCategory';

/** Built-in categories (icons still come from static assets in ItinerarySection until overridden from DB). */
export const DEFAULT_ITINERARY_CATEGORY_NAMES: readonly string[] = [
    'Cruises',
    'Tour Packages',
    'Water Sport',
    'Yachts',
    'House Boat',
    'Cruise Events',
];

/**
 * Dropdown order: defaults first, then DB-only categories by sort_order.
 */
export function mergeItineraryCategoryNames(
    fallback: readonly string[],
    fromDb: ItineraryCategory[]
): string[] {
    const base = new Set(fallback);
    const extras = fromDb
        .filter((r) => r.name && !base.has(r.name))
        .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
    return [...fallback, ...extras.map((e) => e.name)];
}
