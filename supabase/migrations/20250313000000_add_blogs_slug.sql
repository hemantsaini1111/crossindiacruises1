-- Add slug column to blogs table for SEO-friendly URLs (/blog/my-post-title)
-- Slug is unique and derived from title (auto-generated in app when creating/updating)

-- 1. Add nullable slug column
ALTER TABLE public.blogs
ADD COLUMN IF NOT EXISTS slug text;

-- 2. Backfill existing rows: generate slug from title, use id for uniqueness
UPDATE public.blogs
SET slug = (
    COALESCE(
        NULLIF(regexp_replace(regexp_replace(lower(regexp_replace(trim(COALESCE(title, '')), '\s+', '-', 'g')), '[^a-z0-9-]', '', 'g'), '-+', '-', 'g'), ''),
        'post'
    ) || '-' || id
)
WHERE slug IS NULL;

-- Trim leading/trailing hyphens from slug
UPDATE public.blogs
SET slug = regexp_replace(regexp_replace(slug, '-+', '-', 'g'), '^-|-$', '', 'g')
WHERE slug IS NOT NULL;

-- 3. Set NOT NULL and UNIQUE
ALTER TABLE public.blogs
ALTER COLUMN slug SET NOT NULL;

-- Drop unique if we're re-running (e.g. after backfill change)
ALTER TABLE public.blogs
DROP CONSTRAINT IF EXISTS blogs_slug_key;

ALTER TABLE public.blogs
ADD CONSTRAINT blogs_slug_key UNIQUE (slug);

-- 4. Optional: index for fast lookups by slug
CREATE INDEX IF NOT EXISTS idx_blogs_slug ON public.blogs (slug);
