-- =============================================================================
-- FINAL FIX: Update Collaboration Submissions RLS Policy to use 'public' role
-- Run this in Supabase SQL Editor to fix the anonymous access issue
-- =============================================================================

-- Drop the existing policy
DROP POLICY IF EXISTS "collaboration_submissions_insert_public" ON public.collaboration_submissions;

-- Recreate with 'public' role (matches pattern used by bookings_insert_public, payments_insert_public)
-- 'public' role includes both anonymous (anon) and authenticated users
-- This ensures anonymous users can submit forms without login/signup
CREATE POLICY "collaboration_submissions_insert_public"
ON public.collaboration_submissions FOR INSERT
TO public
WITH CHECK (true);

-- Verify the policy was updated correctly
SELECT 
    policyname,
    cmd AS operation,
    roles AS allowed_roles,
    with_check AS restrictions
FROM pg_policies 
WHERE tablename = 'collaboration_submissions'
AND cmd = 'INSERT';

-- Expected result:
-- - policyname: "collaboration_submissions_insert_public"
-- - operation: "INSERT"
-- - allowed_roles: "{public}"  (should show public, not anon,authenticated)
-- - restrictions: "true"
