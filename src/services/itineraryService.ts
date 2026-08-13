/**
 * Itinerary Service Layer
 * 
 * Handles all CRUD operations for itineraries with database schema:
 * - Transforms between DB format (snake_case) and Frontend format (camelCase)
 * - Handles JSONB fields (quick_stats, usps, itinerary_data, faqs)
 * - Handles array fields (inclusions, exclusions, gallery_images)
 */

import { supabase } from '../lib/supabase';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { ItineraryRow, Itinerary, ItineraryInput, ItineraryUpdate, ItineraryListItem, ItineraryType } from '../types/itinerary';

/**
 * Transform database row to frontend Itinerary format
 * Converts: snake_case → camelCase, handles JSONB and arrays
 */
function dbRowToItinerary(row: ItineraryRow): Itinerary {
    const rawSlug = row.slug;
    const frontendSlug = rawSlug === 'sunderban-1n2d' ? 'sunderbanspiratesparty' : rawSlug;
    return {
        id: row.id,
        slug: frontendSlug,
        name: row.name,
        subtitle: row.subtitle || '',
        heroImage: row.hero_image_url || '',
        introText: row.intro_text || '',
        narrativeImage: row.narrative_image_url || '',
        quickStats: row.quick_stats || [],
        usps: row.usps || [],
        itineraries: row.itinerary_data,
        inclusions: row.inclusions || [],
        exclusions: row.exclusions || [],
        faqs: row.faqs || [],
        gallery: row.gallery_images || [],
        duration: row.duration || '',
        location: row.location || '',
        vessel: row.vessel || '',
        startPoint: row.start_point || '',
        endPoint: row.end_point || '',
        price: row.price || '',
        category: row.category || 'Cruises',
        tag: row.tag || '',
        fullDescription: row.full_description || '',
        expeditionBriefing: row.expedition_briefing || '',
        itineraryType: (row.itinerary_type as ItineraryType | undefined) || 'always_available',
        showOnHomepage: row.show_on_homepage ?? true,
        homepageOrder: row.homepage_order ?? null,
        isHidden: row.is_hidden ?? false,
        productCode: row.product_code || '',
        createdAt: row.created_at,
        updatedAt: row.updated_at
    };
}

/**
 * Transform frontend Itinerary to database row format
 * Converts: camelCase → snake_case
 */
function itineraryToDbRow(itinerary: ItineraryInput | ItineraryUpdate): Partial<ItineraryRow> {
    const row: Partial<ItineraryRow> = {};

    if ('slug' in itinerary && itinerary.slug !== undefined) {
        row.slug = itinerary.slug === 'sunderbanspiratesparty' ? 'sunderban-1n2d' : itinerary.slug;
    }
    if ('name' in itinerary && itinerary.name !== undefined) row.name = itinerary.name;
    if ('subtitle' in itinerary) row.subtitle = itinerary.subtitle || null;
    if ('heroImage' in itinerary) row.hero_image_url = itinerary.heroImage || null;
    if ('introText' in itinerary) row.intro_text = itinerary.introText || null;
    if ('narrativeImage' in itinerary) row.narrative_image_url = itinerary.narrativeImage || null;
    if ('quickStats' in itinerary) row.quick_stats = itinerary.quickStats || null;
    if ('usps' in itinerary) row.usps = itinerary.usps || null;
    if ('itineraries' in itinerary && itinerary.itineraries !== undefined) {
        row.itinerary_data = itinerary.itineraries;
    }
    if ('inclusions' in itinerary) row.inclusions = itinerary.inclusions || null;
    if ('exclusions' in itinerary) row.exclusions = itinerary.exclusions || null;
    if ('faqs' in itinerary) row.faqs = itinerary.faqs || null;
    if ('gallery' in itinerary) row.gallery_images = itinerary.gallery || null;
    if ('duration' in itinerary) row.duration = itinerary.duration || null;
    if ('location' in itinerary) row.location = itinerary.location || null;
    if ('vessel' in itinerary) row.vessel = itinerary.vessel || null;
    if ('startPoint' in itinerary) row.start_point = itinerary.startPoint || null;
    if ('endPoint' in itinerary) row.end_point = itinerary.endPoint || null;
    if ('price' in itinerary) row.price = itinerary.price || null;
    if ('category' in itinerary) row.category = itinerary.category || null;
    if ('tag' in itinerary) row.tag = itinerary.tag || null;
    if ('fullDescription' in itinerary) row.full_description = itinerary.fullDescription || null;
    if ('expeditionBriefing' in itinerary) row.expedition_briefing = itinerary.expeditionBriefing || null;
    if ('itineraryType' in itinerary && itinerary.itineraryType !== undefined) {
        row.itinerary_type = itinerary.itineraryType;
    }
    if ('showOnHomepage' in itinerary && itinerary.showOnHomepage !== undefined) {
        row.show_on_homepage = itinerary.showOnHomepage;
    }
    if ('homepageOrder' in itinerary) {
        row.homepage_order = itinerary.homepageOrder ?? null;
    }
    if ('isHidden' in itinerary && itinerary.isHidden !== undefined) {
        row.is_hidden = itinerary.isHidden;
    }
    if ('productCode' in itinerary) row.product_code = itinerary.productCode;

    return row;
}

/**
 * Fetch all itineraries from database
 */
export async function getAllItineraries(client?: SupabaseClient): Promise<{ data: Itinerary[] | null; error: string | null }> {
    try {
        const supabaseClient = client || supabase;
        const { data, error } = await supabaseClient
            .from('itineraries')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching itineraries:', error);
            return { data: null, error: error.message };
        }

        const itineraries = (data || []).map(dbRowToItinerary);
        return { data: itineraries, error: null };
    } catch (error) {
        console.error('Unexpected error fetching itineraries:', error);
        return { data: null, error: 'Failed to fetch itineraries' };
    }
}

/**
 * Fetch itineraries for listing page (simplified format)
 */
export async function getItinerariesForListing(): Promise<{ data: ItineraryListItem[] | null; error: string | null }> {
    try {
        const { data, error } = await supabase
            .from('itineraries')
            .select('id, slug, name, subtitle, full_description, duration, location, vessel, start_point, end_point, price, category, hero_image_url, tag, itinerary_type, show_on_homepage, homepage_order, is_hidden')
            .eq('is_hidden', false)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching itineraries for listing:', error);
            return { data: null, error: error.message };
        }

        const items: ItineraryListItem[] = (data || []).map((row) => {
            const raw = row as Record<string, unknown>;
            const shortDesc = (raw.subtitle ?? raw.sub_title ?? row.subtitle ?? '') as string;
            const frontendSlug = row.slug === 'sunderban-1n2d' ? 'sunderbanspiratesparty' : row.slug;
            return {
                id: row.id,
                slug: frontendSlug,
                name: row.name,
                subtitle: shortDesc || (row.full_description || '').slice(0, 250) || '',
                fullDescription: row.full_description || '',
                duration: row.duration || '',
                location: row.location || '',
                vessel: row.vessel || '',
                startPoint: row.start_point || '',
                endPoint: row.end_point || '',
                price: row.price || '',
                category: row.category || 'Cruises',
                image: row.hero_image_url || '',
                tag: row.tag || '',
                link: `/itinerary/${frontendSlug}`,
                itineraryType: ((row as { itinerary_type?: string }).itinerary_type as ItineraryType | undefined) || 'always_available',
                showOnHomepage: (row as { show_on_homepage?: boolean | null }).show_on_homepage ?? true,
                homepageOrder: (row as { homepage_order?: number | null }).homepage_order ?? null,
                isHidden: (row as { is_hidden?: boolean | null }).is_hidden ?? false,
            };
        });

        return { data: items, error: null };
    } catch (error) {
        console.error('Unexpected error fetching itineraries for listing:', error);
        return { data: null, error: 'Failed to fetch itineraries' };
    }
}

/**
 * Fetch a single itinerary by ID
 */
export async function getItineraryById(id: number, client?: SupabaseClient): Promise<{ data: Itinerary | null; error: string | null }> {
    try {
        const supabaseClient = client || supabase;
        const { data, error } = await supabaseClient
            .from('itineraries')
            .select('*')
            .eq('id', id)
            .single();

        if (error) {
            console.error('Error fetching itinerary:', error);
            return { data: null, error: error.message };
        }

        if (!data) {
            return { data: null, error: 'Itinerary not found' };
        }

        return { data: dbRowToItinerary(data as ItineraryRow), error: null };
    } catch (error) {
        console.error('Unexpected error fetching itinerary:', error);
        return { data: null, error: 'Failed to fetch itinerary' };
    }
}

/**
 * Fetch a single itinerary by slug
 */
export async function getItineraryBySlug(slug: string): Promise<{ data: Itinerary | null; error: string | null }> {
    try {
        const dbSlug = slug === 'sunderbanspiratesparty' ? 'sunderban-1n2d' : slug;
        const { data, error } = await supabase
            .from('itineraries')
            .select('*')
            .in('slug', [dbSlug, slug])
            .eq('is_hidden', false)
            .single();

        if (error) {
            console.error('Error fetching itinerary by slug:', error);
            return { data: null, error: error.message };
        }

        if (!data) {
            return { data: null, error: 'Itinerary not found' };
        }

        return { data: dbRowToItinerary(data as ItineraryRow), error: null };
    } catch (error) {
        console.error('Unexpected error fetching itinerary by slug:', error);
        return { data: null, error: 'Failed to fetch itinerary' };
    }
}

/**
 * Create a new itinerary
 */
export async function createItinerary(itinerary: ItineraryInput, client?: SupabaseClient): Promise<{ data: Itinerary | null; error: string | null }> {
    try {
        const supabaseClient = client || supabase;
        const dbRow = itineraryToDbRow(itinerary);

        // When using default client, require auth and set user_id for RLS. When admin client is passed, allow no user (admin bypass).
        const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
        if (userError || !user) {
            if (!client) {
                return { data: null, error: 'User must be authenticated to create itineraries' };
            }
        }
        const rowToInsert: Partial<ItineraryRow> = {
            ...dbRow,
            ...(user ? { user_id: user.id } : {})
        };

        const { data, error } = await supabaseClient
            .from('itineraries')
            .insert([rowToInsert])
            .select()
            .single();

        if (error) {
            console.error('Error creating itinerary:', error);
            return { data: null, error: error.message };
        }

        return { data: dbRowToItinerary(data as ItineraryRow), error: null };
    } catch (error) {
        console.error('Unexpected error creating itinerary:', error);
        return { data: null, error: 'Failed to create itinerary' };
    }
}

/**
 * Update an existing itinerary
 */
export async function updateItinerary(
    id: number,
    updates: ItineraryUpdate,
    client?: SupabaseClient
): Promise<{ data: Itinerary | null; error: string | null }> {
    try {
        const supabaseClient = client || supabase;
        const dbRow = itineraryToDbRow(updates);

        const { data, error } = await supabaseClient
            .from('itineraries')
            .update(dbRow)
            .eq('id', id)
            .select()
            .single();

        if (error) {
            console.error('Error updating itinerary:', error);
            return { data: null, error: error.message };
        }

        return { data: dbRowToItinerary(data as ItineraryRow), error: null };
    } catch (error) {
        console.error('Unexpected error updating itinerary:', error);
        return { data: null, error: 'Failed to update itinerary' };
    }
}

/**
 * Delete an itinerary
 */
export async function deleteItinerary(id: number, client?: SupabaseClient): Promise<{ error: string | null }> {
    try {
        const supabaseClient = client || supabase;
        const { error } = await supabaseClient
            .from('itineraries')
            .delete()
            .eq('id', id);

        if (error) {
            console.error('Error deleting itinerary:', error);
            return { error: error.message };
        }

        return { error: null };
    } catch (error) {
        console.error('Unexpected error deleting itinerary:', error);
        return { error: 'Failed to delete itinerary' };
    }
}

/**
 * Itinerary service object with all methods
 */
export const itineraryService = {
    getAll: getAllItineraries,
    getForListing: getItinerariesForListing,
    getById: getItineraryById,
    getBySlug: getItineraryBySlug,
    create: createItinerary,
    update: updateItinerary,
    delete: deleteItinerary,
};
