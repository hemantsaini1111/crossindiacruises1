/**
 * Generate a URL-friendly slug from a title.
 * - Lowercase, spaces to hyphens, remove non-alphanumeric except hyphens
 */
export function titleToSlug(title: string): string {
    if (!title || !title.trim()) return '';
    return title
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '') || 'post';
}
