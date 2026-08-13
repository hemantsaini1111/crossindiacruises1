-- =============================================================================
-- ⚠️ MUST RUN THIS SCRIPT ⚠️
-- This fixes the RLS policy to allow anonymous form submissions
-- Run this in Supabase SQL Editor NOW
-- =============================================================================

-- Step 1: Drop the existing INSERT policy
DROP POLICY IF EXISTS "collaboration_submissions_insert_public" ON public.collaboration_submissions;

-- Step 2: Create new policy with 'public' role
-- This allows BOTH anonymous and authenticated users to insert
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

-- ✅ Expected result:
-- - roles: "{public}"  ← Must show "{public}", NOT "{anon,authenticated}"
-- - with_check: "true"

-- =============================================================================
-- After running this script:
-- 1. Hard refresh your browser (Ctrl+Shift+R / Cmd+Shift+R)
-- 2. Clear browser cache if needed
-- 3. Try submitting the form again
-- =============================================================================
