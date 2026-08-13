-- =============================================================================
-- ADD GST STATUS COLUMN TO COLLABORATION SUBMISSIONS
-- Adds gst_status field to track GST number status
-- =============================================================================

-- Add gst_status column to collaboration_submissions table
ALTER TABLE public.collaboration_submissions
ADD COLUMN IF NOT EXISTS gst_status TEXT;

-- Add comment to explain the field
COMMENT ON COLUMN public.collaboration_submissions.gst_status IS 'GST number status: Yes, No, or Preparing for it';
