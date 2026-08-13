-- Add category column to itineraries for grouping (Cruises, Water Sport, Tour Packages, etc.)
ALTER TABLE public.itineraries
ADD COLUMN IF NOT EXISTS category TEXT;

-- Set default for existing rows
UPDATE public.itineraries SET category = 'Cruises' WHERE category IS NULL;
