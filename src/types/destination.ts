/**
 * Destination Type Definitions
 * 
 * These interfaces match the Supabase database schema:
 * - id: bigint (auto-generated)
 * - short_description: snake_case in DB, shortDescription: camelCase in frontend
 * - full_description: snake_case in DB, fullDescription: camelCase in frontend
 * - best_time: snake_case in DB, bestTime: camelCase in frontend
 * - gallery_images: snake_case in DB, galleryImages: camelCase in frontend
 */

/**
 * Database row structure (as returned from Supabase)
 * Matches the schema: public.destinations table
 */
export interface DestinationRow {
    id: number;                    // bigint → number
    name: string;
    image: string | null;
    short_description: string | null;  // snake_case from DB
    full_description: string | null;   // snake_case from DB
    highlights: string[] | null;       // Array of highlights
    best_time: string | null;          // snake_case from DB
    location: string | null;
    gallery_images: string[] | null;   // Array of image URLs (12 images)
    created_at: string;                // timestamp → ISO string
    updated_at: string;                // timestamp → ISO string
}

/**
 * Frontend Destination interface (for components)
 * Uses camelCase for consistency with React conventions
 */
export interface Destination {
    id: number;
    name: string;
    image: string;
    shortDescription: string;
    fullDescription: string;
    highlights: string[];
    bestTime: string;
    location: string;
    galleryImages: string[];      // Array of image URLs
    createdAt?: string;
    updatedAt?: string;
}

/**
 * Destination creation input (for forms)
 * Excludes id, created_at, updated_at (handled by DB)
 */
export interface DestinationInput {
    name: string;
    image: string;
    shortDescription: string;
    fullDescription: string;
    highlights: string[];
    bestTime: string;
    location: string;
    galleryImages: string[];
}

/**
 * Destination update input (partial fields)
 */
export interface DestinationUpdate {
    name?: string;
    image?: string;
    shortDescription?: string;
    fullDescription?: string;
    highlights?: string[];
    bestTime?: string;
    location?: string;
    galleryImages?: string[];
}
