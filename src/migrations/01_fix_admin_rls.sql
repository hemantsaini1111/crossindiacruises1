-- Enable accessing all data for Admins
-- Run this in your Supabase SQL Editor

-- 1. Create a function to check if the user is an admin
-- This avoids infinite recursion in policies
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Create Policy for PROFILES
-- Drop existing policy if it conflicts or just add this one (policies are OR'd)
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;

CREATE POLICY "Admins can view all profiles"
ON profiles FOR SELECT
TO authenticated
USING (
  is_admin() OR auth.uid() = id
);

-- 3. Create Policy for BOOKINGS
DROP POLICY IF EXISTS "Admins can view all bookings" ON bookings;

CREATE POLICY "Admins can view all bookings"
ON bookings FOR SELECT
TO authenticated
USING (
  is_admin() OR auth.uid() = user_id
);

-- 4. Create Policy for ITINERARIES (if needed, though usually public)
-- Itineraries are usually public, but for editing/deleting:
DROP POLICY IF EXISTS "Admins can insert/update/delete itineraries" ON itineraries;
-- (Assuming we want admins to modify itineraries)
CREATE POLICY "Admins can modify itineraries"
ON itineraries FOR ALL
TO authenticated
USING ( is_admin() );

-- 5. IMPORTANT: Make YOURSELF an admin
-- Replace 'your-email@example.com' with your actual email in the query below:
-- UPDATE profiles SET role = 'admin' WHERE email = 'your-email@example.com';
