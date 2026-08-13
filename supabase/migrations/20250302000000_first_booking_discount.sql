-- Migration: Add First Booking Discount fields
-- Created: 2025-03-02

-- 1. Update profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS first_booking_discount_used BOOLEAN DEFAULT false;

-- 2. Update bookings table
ALTER TABLE public.bookings 
ADD COLUMN IF NOT EXISTS first_booking_discount_amount NUMERIC DEFAULT 0;

-- Comment on columns for clarity
COMMENT ON COLUMN public.profiles.first_booking_discount_used IS 'Flag to track if the user has already used their 10% first booking discount';
COMMENT ON COLUMN public.bookings.first_booking_discount_amount IS 'The amount of 10% first booking discount applied to this booking';
