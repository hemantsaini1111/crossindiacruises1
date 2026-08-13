-- Migration: Add family_members column to profiles table
-- Created: 2025-03-05

ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS family_members JSONB DEFAULT '[]'::jsonb;

-- Comment on column for clarity
COMMENT ON COLUMN public.profiles.family_members IS 'List of family members for the user profile, stored as a JSONB array of objects with name, dateOfBirth, and relationship';
