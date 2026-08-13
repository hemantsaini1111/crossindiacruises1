-- =====================================================
-- User Profile Details Migration
-- =====================================================
-- Extends the profiles table with personal information
-- that users can view and update
-- Run this AFTER the main supabase_complete_setup.sql
-- =====================================================

-- Add personal details columns to profiles table
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS phone_number TEXT,
ADD COLUMN IF NOT EXISTS date_of_birth DATE,
ADD COLUMN IF NOT EXISTS gender TEXT CHECK (gender IN ('male', 'female', 'other', 'prefer_not_to_say')),
ADD COLUMN IF NOT EXISTS profile_image_url TEXT,
ADD COLUMN IF NOT EXISTS bio TEXT,

-- Address fields
ADD COLUMN IF NOT EXISTS address_line1 TEXT,
ADD COLUMN IF NOT EXISTS address_line2 TEXT,
ADD COLUMN IF NOT EXISTS city TEXT,
ADD COLUMN IF NOT EXISTS state TEXT,
ADD COLUMN IF NOT EXISTS country TEXT DEFAULT 'India',
ADD COLUMN IF NOT EXISTS postal_code TEXT,

-- Emergency contact
ADD COLUMN IF NOT EXISTS emergency_contact_name TEXT,
ADD COLUMN IF NOT EXISTS emergency_contact_phone TEXT,
ADD COLUMN IF NOT EXISTS emergency_contact_relation TEXT,

-- Preferences
ADD COLUMN IF NOT EXISTS newsletter_subscribed BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS email_notifications BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS preferred_language TEXT DEFAULT 'en';

-- Add index for phone lookups
CREATE INDEX IF NOT EXISTS idx_profiles_phone ON public.profiles(phone_number) WHERE phone_number IS NOT NULL;

-- Add index for location-based queries
CREATE INDEX IF NOT EXISTS idx_profiles_city ON public.profiles(city) WHERE city IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_profiles_country ON public.profiles(country);

-- =====================================================
-- Update RLS Policies for Profile Editing
-- =====================================================

-- Drop old update policy and create new comprehensive one
DROP POLICY IF EXISTS "Users can update their own profile (non-role fields)" ON public.profiles;

-- New update policy that allows users to update all fields EXCEPT role
CREATE POLICY "Users can update their own profile details"
    ON public.profiles
    FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- The prevent_role_change trigger already exists and will
-- prevent users from changing their role even with this policy

-- =====================================================
-- Helper Function: Get Full Address
-- =====================================================

CREATE OR REPLACE FUNCTION public.get_full_address(profile_id UUID)
RETURNS TEXT AS $$
DECLARE
    full_address TEXT;
BEGIN
    SELECT 
        CONCAT_WS(', ',
            NULLIF(address_line1, ''),
            NULLIF(address_line2, ''),
            NULLIF(city, ''),
            NULLIF(state, ''),
            NULLIF(country, ''),
            NULLIF(postal_code, '')
        )
    INTO full_address
    FROM public.profiles
    WHERE id = profile_id;
    
    RETURN COALESCE(full_address, '');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- Helper Function: Get User Display Name
-- =====================================================

CREATE OR REPLACE FUNCTION public.get_display_name(profile_id UUID)
RETURNS TEXT AS $$
DECLARE
    display_name TEXT;
BEGIN
    SELECT 
        COALESCE(
            NULLIF(full_name, ''),
            SPLIT_PART(email, '@', 1),
            'User'
        )
    INTO display_name
    FROM public.profiles
    WHERE id = profile_id;
    
    RETURN display_name;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- Validation Trigger: Phone Number Format
-- =====================================================

CREATE OR REPLACE FUNCTION public.validate_phone_number()
RETURNS TRIGGER AS $$
BEGIN
    -- Allow NULL phone numbers
    IF NEW.phone_number IS NULL THEN
        RETURN NEW;
    END IF;
    
    -- Remove all non-digit characters for validation
    IF LENGTH(REGEXP_REPLACE(NEW.phone_number, '[^0-9]', '', 'g')) < 10 THEN
        RAISE EXCEPTION 'Phone number must contain at least 10 digits';
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER validate_phone_number_trigger
    BEFORE INSERT OR UPDATE OF phone_number ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.validate_phone_number();

-- =====================================================
-- Validation Trigger: Age Requirement (Optional)
-- =====================================================

CREATE OR REPLACE FUNCTION public.validate_age()
RETURNS TRIGGER AS $$
BEGIN
    -- Allow NULL dates of birth
    IF NEW.date_of_birth IS NULL THEN
        RETURN NEW;
    END IF;
    
    -- Check for future dates
    IF NEW.date_of_birth > CURRENT_DATE THEN
        RAISE EXCEPTION 'Date of birth cannot be in the future';
    END IF;
    
    -- Check minimum age (13 years as per common regulations)
    IF NEW.date_of_birth > CURRENT_DATE - INTERVAL '13 years' THEN
        RAISE EXCEPTION 'Users must be at least 13 years old';
    END IF;
    
    -- Check maximum reasonable age (120 years)
    IF NEW.date_of_birth < CURRENT_DATE - INTERVAL '120 years' THEN
        RAISE EXCEPTION 'Invalid date of birth';
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER validate_age_trigger
    BEFORE INSERT OR UPDATE OF date_of_birth ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.validate_age();

-- =====================================================
-- View: Public Profile Information
-- =====================================================
-- Creates a view that shows only non-sensitive profile data
-- Useful for displaying user info in public contexts

CREATE OR REPLACE VIEW public.public_profiles AS
SELECT
    id,
    full_name,
    profile_image_url,
    bio,
    city,
    state,
    country,
    created_at
FROM public.profiles;

-- Grant access to the view
GRANT SELECT ON public.public_profiles TO anon, authenticated;

-- =====================================================
-- Sample Profile Update Function
-- =====================================================
-- Provides a safe way to update profile with validation

CREATE OR REPLACE FUNCTION public.update_user_profile(
    p_full_name TEXT DEFAULT NULL,
    p_phone_number TEXT DEFAULT NULL,
    p_date_of_birth DATE DEFAULT NULL,
    p_gender TEXT DEFAULT NULL,
    p_profile_image_url TEXT DEFAULT NULL,
    p_bio TEXT DEFAULT NULL,
    p_address_line1 TEXT DEFAULT NULL,
    p_address_line2 TEXT DEFAULT NULL,
    p_city TEXT DEFAULT NULL,
    p_state TEXT DEFAULT NULL,
    p_country TEXT DEFAULT NULL,
    p_postal_code TEXT DEFAULT NULL,
    p_emergency_contact_name TEXT DEFAULT NULL,
    p_emergency_contact_phone TEXT DEFAULT NULL,
    p_emergency_contact_relation TEXT DEFAULT NULL,
    p_newsletter_subscribed BOOLEAN DEFAULT NULL,
    p_email_notifications BOOLEAN DEFAULT NULL,
    p_preferred_language TEXT DEFAULT NULL
)
RETURNS public.profiles AS $$
DECLARE
    updated_profile public.profiles;
BEGIN
    -- Ensure user is authenticated
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Not authenticated';
    END IF;
    
    -- Update only provided fields
    UPDATE public.profiles
    SET
        full_name = COALESCE(p_full_name, full_name),
        phone_number = COALESCE(p_phone_number, phone_number),
        date_of_birth = COALESCE(p_date_of_birth, date_of_birth),
        gender = COALESCE(p_gender, gender),
        profile_image_url = COALESCE(p_profile_image_url, profile_image_url),
        bio = COALESCE(p_bio, bio),
        address_line1 = COALESCE(p_address_line1, address_line1),
        address_line2 = COALESCE(p_address_line2, address_line2),
        city = COALESCE(p_city, city),
        state = COALESCE(p_state, state),
        country = COALESCE(p_country, country),
        postal_code = COALESCE(p_postal_code, postal_code),
        emergency_contact_name = COALESCE(p_emergency_contact_name, emergency_contact_name),
        emergency_contact_phone = COALESCE(p_emergency_contact_phone, emergency_contact_phone),
        emergency_contact_relation = COALESCE(p_emergency_contact_relation, emergency_contact_relation),
        newsletter_subscribed = COALESCE(p_newsletter_subscribed, newsletter_subscribed),
        email_notifications = COALESCE(p_email_notifications, email_notifications),
        preferred_language = COALESCE(p_preferred_language, preferred_language),
        updated_at = NOW()
    WHERE id = auth.uid()
    RETURNING * INTO updated_profile;
    
    RETURN updated_profile;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- Query Examples (Commented Out)
-- =====================================================

-- -- Get current user's profile
-- SELECT * FROM public.profiles WHERE id = auth.uid();

-- -- Update profile using function
-- SELECT * FROM public.update_user_profile(
--     p_full_name := 'John Doe',
--     p_phone_number := '+91 98765 43210',
--     p_city := 'Mumbai',
--     p_state := 'Maharashtra'
-- );

-- -- Get formatted address
-- SELECT public.get_full_address(auth.uid());

-- -- Get display name
-- SELECT public.get_display_name(auth.uid());

-- -- View all public profiles
-- SELECT * FROM public.public_profiles;

-- =====================================================
-- Migration Complete
-- =====================================================
-- The profiles table now supports:
-- ✅ Personal information (name, phone, DOB, gender)
-- ✅ Profile customization (image, bio)
-- ✅ Complete address details
-- ✅ Emergency contact information
-- ✅ User preferences (newsletter, notifications, language)
-- ✅ Data validation (phone format, age requirements)
-- ✅ Helper functions for common operations
-- ✅ Public profile view for non-sensitive data
-- =====================================================
