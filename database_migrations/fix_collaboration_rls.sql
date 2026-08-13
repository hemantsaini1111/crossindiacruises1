-- =============================================================================
-- QUICK FIX: Update Collaboration Submissions RLS Policy
-- Run this in Supabase SQL Editor to ensure anonymous users can submit forms
-- This allows ANYONE (no login/signup required) to submit collaboration forms
-- =============================================================================

-- Drop the existing policy
DROP POLICY IF EXISTS "collaboration_submissions_insert_public" ON public.collaboration_submissions;

-- Recreate policy: Allow anonymous users (no authentication required) to insert
-- 'public' role includes both anonymous (anon) and authenticated users
-- This matches the pattern used by bookings_insert_public and payments_insert_public
-- WITH CHECK (true) = no restrictions, anyone can insert
CREATE POLICY "collaboration_submissions_insert_public"
ON public.collaboration_submissions FOR INSERT
TO public
WITH CHECK (true);

-- Verify the policy exists
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE tablename = 'collaboration_submissions';