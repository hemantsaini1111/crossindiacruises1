/**
 * Hooks for itinerary data from Supabase (backend).
 * Used by landing section, listing, browse, detail, and booking pages.
 */

import { useState, useEffect, useCallback } from 'react';
import { itineraryService } from '../services/itineraryService';
import type { ItineraryListItem } from '../types/itinerary';
import type { Itinerary } from '../types/itinerary';
import { itineraries as localItineraries } from '../data/itineraryData';

/** List item with optional category for landing/browse (API has no category; we default to Cruises) */
export type ItineraryCardItem = ItineraryListItem & { category?: string };

/**
 * Fetch itineraries for listing/cards. Returns items with link, image, etc.
 * Add category: 'Cruises' so landing tabs and browse filters work.
 */
export function useItinerariesList(): {
    items: ItineraryCardItem[];
    loading: boolean;
    error: string | null;
    refetch: () => void;
} {
    const [items, setItems] = useState<ItineraryCardItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchList = useCallback(async () => {
        setLoading(true);
        setError(null);
        const { data, error: err } = await itineraryService.getForListing();
        if (err) {
            setError(err);
            setItems([]);
        } else {
            const list = (data || []).map((row) => ({
                ...row,
                category: row.category || 'Cruises',
            }));
            setItems(list);
        }
        setLoading(false);
    }, []);

    useEffect(() => {
        fetchList();
    }, [fetchList]);

    return { items, loading, error, refetch: fetchList };
}

/**
 * Detail shape expected by ItineraryDetail (API Itinerary + optional content/sketchImages/pricing).
 */
export type ItineraryDetailData = Itinerary & {
    content?: Record<string, string>;
    sketchImages?: Record<string, string>;
    pricing?: { basePriceOnline?: string; currency?: string; adult?: number };
    productCode?: string;
};

/**
 * Fetch a single itinerary by slug for detail page.
 * Maps API Itinerary to shape used by ItineraryDetail (content/sketchImages default to {}).
 */
export function useItineraryBySlug(slug: string | null | undefined): {
    data: ItineraryDetailData | null;
    loading: boolean;
    error: string | null;
    refetch: () => void;
} {
    const [data, setData] = useState<ItineraryDetailData | null>(null);
    const [loading, setLoading] = useState(!!slug);
    const [error, setError] = useState<string | null>(null);

    const fetchOne = useCallback(async () => {
        if (!slug) {
            setData(null);
            setLoading(false);
            return;
        }
        setLoading(true);
        setError(null);
        const { data: apiData, error: err } = await itineraryService.getBySlug(slug);
        if (err || !apiData) {
            // Check local fallback
            const local = localItineraries.find(it => it.id === slug || it.link.endsWith(`/${slug}`));
            if (local) {
                // Transform local format to ItineraryDetailData
                setData({
                    ...local,
                    itineraryType: 'always_available',
                    slug: slug,
                    subtitle: local.tag || '',
                    heroImage: local.image,
                    introText: local.fullDescription,
                    narrativeImage: local.image,
                    quickStats: [
                        { label: 'Duration', value: local.duration, iconType: 'Clock' },
                        { label: 'Location', value: local.location, iconType: 'MapPin' },
                        { label: 'Vessel', value: local.vessel || 'Cruise Ship', iconType: 'Ship' }
                    ],
                    usps: [
                        { text: 'Premium Onboard Dining' },
                        { text: 'Expert Guided Tours' },
                        { text: 'Cultural Immersive Activities' }
                    ],
                    itineraries: {
                        'Standard': [
                            {
                                day: 'Day 1: Arrival & Boarding',
                                events: [
                                    { time: '12:00 PM', title: 'Welcome Aboard', description: 'Check-in and orientation session.' },
                                    { time: '04:00 PM', title: 'Sunset Cruise', description: 'Witness the beauty from the deck.' }
                                ]
                            }
                        ]
                    },
                    inclusions: ['Accommodation', 'All Meals', 'Guided Shore Excursions', 'Taxes'],
                    exclusions: ['Personal Expenses', 'Flight/Train Tickets', 'Travel Insurance'],
                    faqs: [
                        { q: 'What should I pack?', a: 'Comfortable clothing, sun protection, and a camera.' },
                        { q: 'Is Wi-Fi available?', a: 'Limited connectivity is available on board.' }
                    ],
                    gallery: [local.image],
                    content: {},
                    sketchImages: {},
                } as any);
                setError(null);
            } else {
                setError(err || 'Itinerary not found');
                setData(null);
            }
            } else if (apiData) {
            setData({
                ...apiData,
                itineraryType: apiData.itineraryType || 'always_available',
                gallery: apiData.gallery || [],
                content: {},
                sketchImages: {},
            });
        }
        setLoading(false);
    }, [slug]);

    useEffect(() => {
        fetchOne();
    }, [fetchOne]);

    return { data, loading, error, refetch: fetchOne };
}
