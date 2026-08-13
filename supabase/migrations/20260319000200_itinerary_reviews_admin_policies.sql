-- Allow admins to fully manage itinerary reviews
-- Uses profiles.role = 'admin' check

DROP POLICY IF EXISTS "Admins can read all itinerary reviews" ON public.itinerary_reviews;
CREATE POLICY "Admins can read all itinerary reviews"
ON public.itinerary_reviews
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = auth.uid()
      AND p.role = 'admin'
  )
);

DROP POLICY IF EXISTS "Admins can update all itinerary reviews" ON public.itinerary_reviews;
CREATE POLICY "Admins can update all itinerary reviews"
ON public.itinerary_reviews
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = auth.uid()
      AND p.role = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = auth.uid()
      AND p.role = 'admin'
  )
);
