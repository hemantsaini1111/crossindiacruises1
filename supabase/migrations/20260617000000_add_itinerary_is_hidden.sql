-- Migration to add is_hidden flag to itineraries table
ALTER TABLE public.itineraries ADD COLUMN IF NOT EXISTS is_hidden BOOLEAN DEFAULT FALSE;

-- Indexes for performance (optional but recommended for production)
CREATE INDEX IF NOT EXISTS idx_itineraries_is_hidden ON public.itineraries(is_hidden) WHERE is_hidden = FALSE;
