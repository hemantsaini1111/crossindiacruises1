-- Add about_author to blogs for "About the Author" content (nullable)
ALTER TABLE public.blogs
ADD COLUMN IF NOT EXISTS about_author text;

COMMENT ON COLUMN public.blogs.about_author IS 'Author biography / about text shown in blog detail sidebar';
