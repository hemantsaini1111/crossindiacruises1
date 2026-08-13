/**
 * Blog Type Definitions
 *
 * Matches public.blogs schema:
 * id (bigint), title, excerpt, content, category, read_time, author, date, image_url, created_at, slug (NOT NULL UNIQUE)
 */

/**
 * Database row structure (as returned from Supabase)
 * Matches public.blogs: slug is text NOT NULL UNIQUE
 */
export interface BlogRow {
    id: number;
    title: string;
    slug: string;                   // NOT NULL UNIQUE in DB
    excerpt: string | null;
    content: string | null;
    category: string | null;
    read_time: string | null;
    author: string | null;
    about_author: string | null;     // Author bio / "About the Author" text
    date: string;                  // DATE → ISO string 'YYYY-MM-DD'
    image_url: string | null;
    created_at: string;
}

/**
 * Frontend Blog interface (for components and forms)
 * Uses camelCase for consistency with React conventions
 */
export interface Blog {
    id: number;
    title: string;
    slug: string;                   // URL slug for /blog/:slug (always set, from DB or id fallback)
    excerpt: string;
    content: string;
    category: string;
    readTime: string;              // camelCase for frontend
    author: string;
    aboutAuthor: string;           // Author bio / "About the Author"
    date: string;                  // Formatted date string (e.g., "December 19, 2024")
    image: string;                 // camelCase for frontend
    createdAt?: string;            // Optional, for sorting/filtering
}

/**
 * Blog creation input (for forms)
 * Excludes id and created_at (handled by DB)
 */
export interface BlogInput {
    title: string;
    slug?: string;                  // auto-generated from title if not provided
    excerpt: string;
    content: string;
    category: string;
    readTime: string;
    author: string;
    aboutAuthor?: string;           // Author bio (optional on create)
    date: string;
    image: string;
}

/**
 * Blog update input (partial fields)
 */
export interface BlogUpdate {
    title?: string;
    slug?: string;
    excerpt?: string;
    content?: string;
    category?: string;
    readTime?: string;
    author?: string;
    aboutAuthor?: string;
    date?: string;
    image?: string;
}
