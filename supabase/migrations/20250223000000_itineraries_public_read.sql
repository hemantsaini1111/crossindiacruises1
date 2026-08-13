-- Allow public read of itineraries so /browse works without login.
-- Supabase uses role "anon" for unauthenticated requests; "authenticated" for logged-in.
-- Without a SELECT policy for anon, the browse page returns no rows in production.

ALTER TABLE public.itineraries ENABLE ROW LEVEL SECURITY;

-- Allow anonymous (unauthenticated) users to read all itineraries
DROP POLICY IF EXISTS "Allow anon read itineraries" ON public.itineraries;
CREATE POLICY "Allow anon read itineraries"
ON public.itineraries
FOR SELECT
TO anon
USING (true);

-- Allow authenticated users to read all itineraries (browse, detail pages)
DROP POLICY IF EXISTS "Allow authenticated read itineraries" ON public.itineraries;
CREATE POLICY "Allow authenticated read itineraries"
ON public.itineraries
FOR SELECT
TO authenticated
USING (true);
