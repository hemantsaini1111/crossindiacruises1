/**
 * Event Type Definitions
 * 
 * These interfaces match the Supabase database schema:
 * - id: bigint (auto-generated)
 * - image_url: snake_case in DB, imageUrl: camelCase in frontend
 * - read_time: snake_case in DB, readTime: camelCase in frontend
 */

/**
 * Database row structure (as returned from Supabase)
 * Matches the schema: public.events table
 */
export interface EventRow {
    id: number;                    // bigint → number
    title: string;
    summary: string | null;
    date: string | null;
    time: string | null;
    location: string | null;
    category: string | null;
    read_time: string | null;      // snake_case from DB
    image_url: string | null;      // snake_case from DB
    content: string | null;        // HTML content
    highlights: string[] | null;   // Array of highlights
    gallery_images: string[] | null; // Array of gallery image URLs
    created_at: string;           // timestamp → ISO string
}

/**
 * Frontend Event interface (for components)
 * Uses camelCase for consistency with React conventions
 */
export interface Event {
    id: number;
    title: string;
    summary: string;
    content: string;
    date: string;
    time?: string;
    location: string;
    category: string;
    readTime: string;             // camelCase
    imageUrl: string;              // camelCase
    highlights: string[];
    gallery?: { image: string; caption: string }[]; // Optional gallery with captions
    createdAt?: string;
}

/**
 * Event creation input (for forms)
 * Excludes id and created_at (handled by DB)
 */
export interface EventInput {
    title: string;
    summary: string;
    content: string;
    date: string;
    time?: string;
    location: string;
    category: string;
    readTime: string;
    image: string; // Hero image
    highlights: string[];
    gallery?: { image: string; caption: string }[]; // Structure: [frameImage1, frameImage2, ...momentsImages (exactly 4)]
}

/**
 * Event update input (partial fields)
 */
export interface EventUpdate {
    title?: string;
    summary?: string;
    content?: string;
    date?: string;
    time?: string;
    location?: string;
    category?: string;
    readTime?: string;
    image?: string;
    highlights?: string[];
    gallery?: { image: string; caption: string }[];
}
