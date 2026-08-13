import type { ItineraryListItem } from '../types/itinerary';
import type { CruiseExperience } from '../data/experienceData';

/** Query value for `/discover?location=RiverHeritage` (hero slider 4 curated list). */
export const RIVER_HERITAGE_LOCATION_PARAM = 'RiverHeritage';

/**
 * Pick the curated river-cruise itineraries by distinctive title fragments.
 * Order (as cards on the River Heritage page):
 * 1) Bengal Ganga (Kolkata)
 * 2) Little Europe in Bengal Tour
 * 3) Serampore Heritage Trail
 * 4) Bhitarkanika Mangrove Majesty
 * 5) Creeks & Crocodiles
 */
export function pickRiverHeritageItineraries(
    items: ItineraryListItem[]
): ItineraryListItem[] {
    const pool = [...items];
    const out: ItineraryListItem[] = [];

    const take = (predicate: (name: string) => boolean) => {
        const idx = pool.findIndex((it) => predicate(it.name));
        if (idx === -1) return;
        out.push(pool[idx]);
        pool.splice(idx, 1);
    };

    take((n) => /bengal\s*ganga/i.test(n));
    take((n) => /little\s*europe\s*in\s*bengal/i.test(n));
    take((n) => /serampore\s*heritage\s*trail/i.test(n));
    take((n) => /mangrove\s*majesty/i.test(n) && /bhitarkanika/i.test(n));
    take((n) => /creeks/i.test(n) && /crocodiles/i.test(n));

    return out;
}

export function mapListingToCruiseExperience(it: ItineraryListItem): CruiseExperience {
    const route = [it.startPoint, it.endPoint].filter(Boolean).join(' → ');
    return {
        id: String(it.id),
        title: it.name,
        location: it.location || route || 'India',
        price: it.price,
        duration: it.duration,
        image: it.image,
        cardImage: it.image,
        itineraryId: it.slug,
    };
}
