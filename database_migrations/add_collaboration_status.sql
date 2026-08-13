-- =============================================================================
-- Add Status Column to Collaboration Submissions
-- Adds a status field to track submission states: approved, not_qualified, on_hold
-- =============================================================================

-- Add status column with default value 'on_hold'
ALTER TABLE public.collaboration_submissions
ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'on_hold' CHECK (status IN ('approved', 'not_qualified', 'on_hold'));

-- Create index for faster status filtering
CREATE INDEX IF NOT EXISTS idx_collaboration_submissions_status 
ON public.collaboration_submissions(status);

-- Add UPDATE policy for admins to update status
DROP POLICY IF EXISTS "collaboration_submissions_update_admin" ON public.collaboration_submissions;

CREATE POLICY "collaboration_submissions_update_admin"
ON public.collaboration_submissions FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- =============================================================================
-- Migration Complete!
-- Status field added with values: 'approved', 'not_qualified', 'on_hold'
-- Admins can now update submission statuses
-- =============================================================================
