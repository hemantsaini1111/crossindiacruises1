-- Create itinerary reviews table
CREATE TABLE IF NOT EXISTS public.itinerary_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  itinerary_slug text NOT NULL,
  itinerary_name text NOT NULL,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  traveler_name text NOT NULL,
  overall_rating integer NOT NULL CHECK (overall_rating BETWEEN 1 AND 5),
  experience_rating integer NOT NULL CHECK (experience_rating BETWEEN 1 AND 5),
  service_rating integer NOT NULL CHECK (service_rating BETWEEN 1 AND 5),
  cleanliness_rating integer NOT NULL CHECK (cleanliness_rating BETWEEN 1 AND 5),
  value_rating integer NOT NULL CHECK (value_rating BETWEEN 1 AND 5),
  review_text text NOT NULL,
  image_urls text[] NOT NULL DEFAULT '{}',
  is_approved boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT itinerary_reviews_user_itinerary_unique UNIQUE (user_id, itinerary_slug)
);

CREATE INDEX IF NOT EXISTS idx_itinerary_reviews_slug ON public.itinerary_reviews(itinerary_slug);
CREATE INDEX IF NOT EXISTS idx_itinerary_reviews_created_at ON public.itinerary_reviews(created_at DESC);

-- Keep updated_at in sync
CREATE OR REPLACE FUNCTION public.set_itinerary_reviews_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tr_set_itinerary_reviews_updated_at ON public.itinerary_reviews;
CREATE TRIGGER tr_set_itinerary_reviews_updated_at
BEFORE UPDATE ON public.itinerary_reviews
FOR EACH ROW
EXECUTE FUNCTION public.set_itinerary_reviews_updated_at();

ALTER TABLE public.itinerary_reviews ENABLE ROW LEVEL SECURITY;

-- Public can read only approved reviews
DROP POLICY IF EXISTS "Public can read approved itinerary reviews" ON public.itinerary_reviews;
CREATE POLICY "Public can read approved itinerary reviews"
ON public.itinerary_reviews
FOR SELECT
TO public
USING (is_approved = true);

-- Owners can read their own reviews (including pending approval)
DROP POLICY IF EXISTS "Users can read own itinerary reviews" ON public.itinerary_reviews;
CREATE POLICY "Users can read own itinerary reviews"
ON public.itinerary_reviews
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Only authenticated buyers can create one review for purchased itinerary
DROP POLICY IF EXISTS "Users can insert review only after purchase" ON public.itinerary_reviews;
CREATE POLICY "Users can insert review only after purchase"
ON public.itinerary_reviews
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = user_id
  AND EXISTS (
    SELECT 1
    FROM public.bookings b
    WHERE b.user_id = auth.uid()
      AND lower(trim(b.itinerary_id)) = lower(trim(itinerary_slug))
      AND b.booking_status <> 'cancelled'
      AND (b.payment_status = 'paid' OR b.booking_status IN ('confirmed', 'completed'))
  )
);

-- Owners can update their own review while pending
DROP POLICY IF EXISTS "Users can update own pending itinerary reviews" ON public.itinerary_reviews;
CREATE POLICY "Users can update own pending itinerary reviews"
ON public.itinerary_reviews
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id AND is_approved = false)
WITH CHECK (auth.uid() = user_id AND is_approved = false);
