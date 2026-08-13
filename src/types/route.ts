/**
 * Route Type Definitions
 * 
 * These interfaces match the Supabase database schema:
 * - Complex nested data stored as JSONB
 * - snake_case in DB, camelCase in frontend
 */

/**
 * Route Itinerary Item (nested in itinerary JSONB)
 */
export interface RouteItineraryItem {
    day: string;
    title: string;
    description: string;
}

/**
 * Route Chronicle (nested in chronicles JSONB)
 */
export interface RouteChronicle {
    tag: string;
    title: string;
    description: string;
    image: string;
}

/**
 * Database row structure (as returned from Supabase)
 * Matches the schema: public.routes table
 */
export interface RouteRow {
    id: number;                    // bigint → number
    name: string;
    start_point: string;
    end_point: string;
    duration: string;
    distance: string;
    price: string;
    image: string | null;
    map_image: string | null;
    highlights: string[] | null;
    full_description: string | null;
    itinerary: RouteItineraryItem[] | null;  // JSONB
    chronicles: RouteChronicle[] | null;     // JSONB
    user_id: string | null;          // UUID of user who created this route
    created_at: string;             // timestamp → ISO string
    updated_at: string;             // timestamp → ISO string
}

/**
 * Frontend Route interface (for components)
 * Uses camelCase for consistency with React conventions
 */
export interface Route {
    id: number;
    name: string;
    startPoint: string;
    endPoint: string;
    duration: string;
    distance: string;
    price: string;
    image: string;
    mapImage: string;
    highlights: string[];
    fullDescription: string;
    itinerary: RouteItineraryItem[];
    chronicles: RouteChronicle[];
    createdAt: string;
    updatedAt: string;
}

/**
 * Input type for creating a new route
 */
export interface RouteInput {
    name: string;
    startPoint: string;
    endPoint: string;
    duration: string;
    distance: string;
    price: string;
    image?: string;
    mapImage?: string;
    highlights?: string[];
    fullDescription?: string;
    itinerary?: RouteItineraryItem[];
    chronicles?: RouteChronicle[];
}

/**
 * Update type for updating an existing route
 */
export interface RouteUpdate extends Partial<RouteInput> {
    id?: never; // Prevent updating ID
}

/**
 * Simplified route for listing page
 */
export interface RouteListItem {
    id: number;
    name: string;
    startPoint: string;
    endPoint: string;
    duration: string;
    distance: string;
    price: string;
    image: string;
    highlights: string[];
    link: string;
}
