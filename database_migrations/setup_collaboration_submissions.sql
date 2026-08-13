-- =============================================================================
-- COMPLETE COLLABORATION SUBMISSIONS SETUP
-- Run this single SQL file in Supabase SQL Editor to set up everything.
-- Creates table, RLS policies, and indexes for collaboration form submissions.
-- =============================================================================

-- 1. Ensure is_admin() function exists (required for RLS policies)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Create collaboration_submissions table
CREATE TABLE IF NOT EXISTS public.collaboration_submissions (
    id BIGSERIAL PRIMARY KEY,
    company_name TEXT NOT NULL,
    operator_type TEXT NOT NULL,
    operating_regions TEXT NOT NULL,
    contact_name TEXT NOT NULL,
    designation TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    vessel_types TEXT NOT NULL,
    passenger_capacity TEXT NOT NULL,
    cruise_durations TEXT[], -- Array of strings
    custom_duration TEXT,
    collaboration_nature TEXT[], -- Array of strings
    proposal TEXT,
    agreement BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Enable Row Level Security
ALTER TABLE public.collaboration_submissions ENABLE ROW LEVEL SECURITY;

-- 4. Drop existing policies if they exist (for idempotency)
DROP POLICY IF EXISTS "collaboration_submissions_insert_public" ON public.collaboration_submissions;
DROP POLICY IF EXISTS "collaboration_submissions_select_admin" ON public.collaboration_submissions;
DROP POLICY IF EXISTS "collaboration_submissions_delete_admin" ON public.collaboration_submissions;

-- 5. Create RLS Policies

-- Policy: Anyone (public/anonymous) can submit collaboration forms
-- NO LOGIN OR SIGNUP REQUIRED - completely open for anonymous submissions
-- 'public' role includes both anonymous (anon) and authenticated users
-- This matches the pattern used by bookings_insert_public and payments_insert_public
-- WITH CHECK (true) = no restrictions, anyone can insert
CREATE POLICY "collaboration_submissions_insert_public"
ON public.collaboration_submissions FOR INSERT
TO public
WITH CHECK (true);

-- Policy: Only authenticated admins can view submissions
CREATE POLICY "collaboration_submissions_select_admin"
ON public.collaboration_submissions FOR SELECT
TO authenticated
USING (public.is_admin());

-- Policy: Only authenticated admins can delete submissions
CREATE POLICY "collaboration_submissions_delete_admin"
ON public.collaboration_submissions FOR DELETE
TO authenticated
USING (public.is_admin());

-- 6. Create index for faster queries (sorted by newest first)
CREATE INDEX IF NOT EXISTS idx_collaboration_submissions_created_at 
ON public.collaboration_submissions(created_at DESC);

-- =============================================================================
-- Setup Complete!
-- The collaboration form at /collaborate will now save submissions to this table.
-- Admins can view submissions at /admin/collaborations
-- =============================================================================
