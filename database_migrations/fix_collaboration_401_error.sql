-- =============================================================================
-- FIX 401 ERROR: Update Collaboration Submissions RLS Policy
-- This fixes the "Access denied" error for anonymous form submissions
-- =============================================================================

-- Step 1: Drop the existing policy
DROP POLICY IF EXISTS "collaboration_submissions_insert_public" ON public.collaboration_submissions;

-- Step 2: Recreate with 'public' role (matches bookings_insert_public pattern)
-- 'public' role includes both anonymous (anon) and authenticated users
CREATE POLICY "collaboration_submissions_insert_public"
ON public.collaboration_submissions FOR INSERT
TO public
WITH CHECK (true);

-- Step 3: Verify the policy was created correctly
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
-- - allowed_roles: "{public}"  ← Should show "public", NOT "anon,authenticated"
-- - restrictions: "true"

-- If you see "{anon,authenticated}" instead of "{public}", the policy wasn't updated correctly.
-- Run this script again.

-- =============================================================================
-- IMPORTANT: After running this script, refresh your browser and try submitting
-- the form again. The 401 error should be resolved.
-- =============================================================================
