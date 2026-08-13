-- =============================================================================
-- COMPLETE FIX: Collaboration Submissions RLS Policy
-- This ensures anonymous users can submit forms without authentication
-- =============================================================================

-- Step 1: Drop ALL existing policies for collaboration_submissions
DROP POLICY IF EXISTS "collaboration_submissions_insert_public" ON public.collaboration_submissions;
DROP POLICY IF EXISTS "collaboration_submissions_select_admin" ON public.collaboration_submissions;
DROP POLICY IF EXISTS "collaboration_submissions_delete_admin" ON public.collaboration_submissions;

-- Step 2: Recreate INSERT policy with 'public' role
-- 'public' role includes both anonymous (anon) and authenticated users
-- This matches the pattern used by bookings_insert_public and payments_insert_public
CREATE POLICY "collaboration_submissions_insert_public"
ON public.collaboration_submissions FOR INSERT
TO public
WITH CHECK (true);

-- Step 3: Recreate SELECT policy (admin only)
CREATE POLICY "collaboration_submissions_select_admin"
ON public.collaboration_submissions FOR SELECT
TO authenticated
USING (public.is_admin());

-- Step 4: Recreate DELETE policy (admin only)
CREATE POLICY "collaboration_submissions_delete_admin"
ON public.collaboration_submissions FOR DELETE
TO authenticated
USING (public.is_admin());

-- Step 5: Verify all policies
SELECT 
    policyname,
    cmd AS operation,
    roles AS allowed_roles,
    with_check AS restrictions
FROM pg_policies 
WHERE tablename = 'collaboration_submissions'
ORDER BY cmd;

-- Expected results:
-- INSERT: roles should be "{public}" (NOT "{anon,authenticated}")
-- SELECT: roles should be "{authenticated}"
-- DELETE: roles should be "{authenticated}"

-- =============================================================================
-- IMPORTANT: After running this script:
-- 1. Refresh your browser (hard refresh: Ctrl+Shift+R or Cmd+Shift+R)
-- 2. Clear browser cache if needed
-- 3. Try submitting the form again
-- =============================================================================
