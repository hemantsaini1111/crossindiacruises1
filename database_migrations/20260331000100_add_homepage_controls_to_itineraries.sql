-- Add controls for landing page "Exclusive Itineraries" visibility + ordering
ALTER TABLE public.itineraries
ADD COLUMN IF NOT EXISTS show_on_homepage boolean NOT NULL DEFAULT true,
ADD COLUMN IF NOT EXISTS homepage_order integer;

-- Helpful index for landing page query/filtering
CREATE INDEX IF NOT EXISTS idx_itineraries_homepage_controls
ON public.itineraries (show_on_homepage, homepage_order, created_at DESC);

