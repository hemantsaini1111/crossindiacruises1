/**
 * Itinerary Type Definitions
 * 
 * These interfaces match the Supabase database schema:
 * - Complex nested data stored as JSONB
 * - snake_case in DB, camelCase in frontend
 */

/**
 * Itinerary Time Event (nested in DayPlan)
 */
export interface ItineraryTimeEvent {
    time: string;
    title: string;
    description: string;
}

/**
 * Day Plan (nested in itinerary_data)
 */
export interface DayPlan {
    day: string;
    events: ItineraryTimeEvent[];
    image?: string;  // Image URL for the day
}

/**
 * Quick Stat (stored in quick_stats JSONB)
 */
export interface QuickStat {
    label: string;
    value: string;
    iconType: string;
}

/**
 * USP (stored in usps JSONB)
 */
export interface USP {
    iconType?: string; // Optional - not used in frontend display
    text: string;
}

/**
 * FAQ (stored in faqs JSONB)
 */
export interface FAQ {
    q: string;
    a: string;
}

/**
 * Itinerary Data Structure (stored in itinerary_data JSONB)
 * Key-value pairs where key is version (e.g., "1N2D", "2N3D") and value is DayPlan[]
 */
export type ItineraryData = Record<string, DayPlan[]>;

/** always_available: pay online and book. limited: enquiry flow (pay at dock, admin follows up). */
export type ItineraryType = 'always_available' | 'limited';

/**
 * Database row structure (as returned from Supabase)
 * Matches the schema: public.itineraries table
 */
export interface ItineraryRow {
    id: number;                    // bigint → number
    slug: string;
    name: string;
    subtitle: string | null;
    hero_image_url: string | null;
    intro_text: string | null;
    narrative_image_url: string | null;  // Image for narrative section
    quick_stats: QuickStat[] | null;  // JSONB
    usps: USP[] | null;              // JSONB
    itinerary_data: ItineraryData;   // JSONB (required)
    inclusions: string[] | null;
    exclusions: string[] | null;
    faqs: FAQ[] | null;              // JSONB
    gallery_images: string[] | null;
    duration: string | null;
    location: string | null;
    vessel: string | null;
    start_point: string | null;
    end_point: string | null;
    price: string | null;
    category: string | null;
    tag: string | null;
    full_description: string | null;
    expedition_briefing: string | null;  // Expedition briefing content
    itinerary_type?: ItineraryType | null;
    show_on_homepage?: boolean | null;
    homepage_order?: number | null;
    is_hidden?: boolean | null;
    product_code: string;            // PNR category code (e.g. CC01)
    user_id: string | null;          // UUID of user who created this itinerary
    created_at: string;             // timestamp → ISO string
    updated_at: string;             // timestamp → ISO string
}

/**
 * Frontend Itinerary interface (for components)
 * Uses camelCase for consistency with React conventions
 */
export interface Itinerary {
    id: number;
    slug: string;
    name: string;
    subtitle: string;
    heroImage: string;
    introText: string;
    narrativeImage: string;
    quickStats: QuickStat[];
    usps: USP[];
    itineraries: ItineraryData;  // Same structure as DB
    inclusions: string[];
    exclusions: string[];
    faqs: FAQ[];
    gallery: string[];
    duration: string;
    location: string;
    vessel: string;
    startPoint: string;
    endPoint: string;
    price: string;
    category: string;
    tag: string;
    fullDescription: string;
    expeditionBriefing: string;
    itineraryType: ItineraryType;
    showOnHomepage: boolean;
    homepageOrder: number | null;
    isHidden: boolean;
    productCode: string;             // PNR category code
    createdAt: string;
    updatedAt: string;
}

/**
 * Input type for creating a new itinerary
 */
export interface ItineraryInput {
    slug: string;
    name: string;
    subtitle?: string;
    heroImage?: string;
    introText?: string;
    narrativeImage?: string;
    quickStats?: QuickStat[];
    usps?: USP[];
    itineraries: ItineraryData;
    inclusions?: string[];
    exclusions?: string[];
    faqs?: FAQ[];
    gallery?: string[];
    duration?: string;
    location?: string;
    vessel?: string;
    startPoint?: string;
    endPoint?: string;
    price?: string;
    category?: string;
    tag?: string;
    fullDescription?: string;
    expeditionBriefing?: string;
    itineraryType?: ItineraryType;
    showOnHomepage?: boolean;
    homepageOrder?: number | null;
    isHidden?: boolean;
    productCode?: string;            // Optional during input, can be auto-assigned
}

/**
 * Update type for updating an existing itinerary
 */
export interface ItineraryUpdate extends Partial<ItineraryInput> {
    id?: never; // Prevent updating ID
}

/**
 * Simplified itinerary for listing page
 */
export interface ItineraryListItem {
    id: number;
    slug: string;
    name: string;
    subtitle: string;
    fullDescription: string;
    duration: string;
    location: string;
    vessel: string;
    startPoint: string;
    endPoint: string;
    price: string;
    category: string;
    image: string;
    tag: string;
    link: string;
    itineraryType?: ItineraryType;
    showOnHomepage?: boolean;
    homepageOrder?: number | null;
    isHidden?: boolean;
}
