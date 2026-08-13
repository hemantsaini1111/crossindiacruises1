-- =============================================================================
-- VERIFY: Anonymous Access for Collaboration Submissions
-- Run this to verify that anonymous users can submit forms without login
-- =============================================================================

-- Check current RLS policies
SELECT 
    policyname,
    cmd AS operation,
    roles AS allowed_roles,
    with_check AS restrictions
FROM pg_policies 
WHERE tablename = 'collaboration_submissions'
ORDER BY cmd;

-- Expected result for INSERT policy:
-- - policyname: "collaboration_submissions_insert_public"
-- - operation: "INSERT"
-- - allowed_roles: "{anon,authenticated}"  (anon = anonymous/unauthenticated users)
-- - restrictions: "true" (no restrictions)

-- If you see "anon" in the roles, anonymous users CAN submit without login/signup
-- If you DON'T see "anon", run the fix_collaboration_rls.sql script
