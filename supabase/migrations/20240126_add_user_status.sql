-- Add status column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'blocked', 'suspended'));

-- Add comment
COMMENT ON COLUMN public.profiles.status IS 'User account status: active, blocked, or suspended';

-- Index for faster filtering by status
CREATE INDEX IF NOT EXISTS idx_profiles_status ON public.profiles(status);
