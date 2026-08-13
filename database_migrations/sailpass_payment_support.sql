-- Migration: Add SailPass Subscription Payment Support
-- Description: Adds fields to payments table to support SailPass subscription payments
-- Date: 2026-02-19

-- Step 1: Make booking_id nullable (required for subscription payments)
-- First, drop the existing NOT NULL constraint if it exists
DO $$
BEGIN
    -- Check if booking_id has a NOT NULL constraint
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'payments' 
        AND column_name = 'booking_id' 
        AND is_nullable = 'NO'
    ) THEN
        -- Drop foreign key constraint temporarily
        ALTER TABLE public.payments DROP CONSTRAINT IF EXISTS payments_booking_id_fkey;
        
        -- Make booking_id nullable
        ALTER TABLE public.payments ALTER COLUMN booking_id DROP NOT NULL;
        
        -- Re-add foreign key constraint
        ALTER TABLE public.payments
        ADD CONSTRAINT payments_booking_id_fkey 
        FOREIGN KEY (booking_id) REFERENCES public.bookings(id);
    END IF;
END $$;

-- Step 2: Add membership_id field to payments table for subscription payments
ALTER TABLE public.payments
ADD COLUMN IF NOT EXISTS membership_id uuid,
ADD COLUMN IF NOT EXISTS payment_type text DEFAULT 'booking' CHECK (payment_type = ANY (ARRAY['booking'::text, 'subscription'::text]));

-- Step 3: Add foreign key constraint for membership_id
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'payments_membership_id_fkey'
    ) THEN
        ALTER TABLE public.payments
        ADD CONSTRAINT payments_membership_id_fkey 
        FOREIGN KEY (membership_id) REFERENCES public.members(id);
    END IF;
END $$;

-- Step 4: Add check constraint to ensure either booking_id or membership_id is present
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'payments_booking_or_membership_check'
    ) THEN
        ALTER TABLE public.payments
        ADD CONSTRAINT payments_booking_or_membership_check 
        CHECK (
            (booking_id IS NOT NULL AND membership_id IS NULL AND payment_type = 'booking') OR
            (membership_id IS NOT NULL AND booking_id IS NULL AND payment_type = 'subscription')
        );
    END IF;
END $$;

-- Step 5: Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_payments_membership_id ON public.payments(membership_id);
CREATE INDEX IF NOT EXISTS idx_payments_payment_type ON public.payments(payment_type);
CREATE INDEX IF NOT EXISTS idx_benefit_usage_member_id ON public.benefit_usage(member_id);
CREATE INDEX IF NOT EXISTS idx_benefit_usage_type_period ON public.benefit_usage(member_id, benefit_type, period_start, period_end);
CREATE INDEX IF NOT EXISTS idx_members_user_id_status ON public.members(user_id, status, expires_at);
CREATE INDEX IF NOT EXISTS idx_members_status_expires ON public.members(status, expires_at);
CREATE INDEX IF NOT EXISTS idx_bookings_sailpass_member_id ON public.bookings(sailpass_member_id);

-- Step 6: Add comments for documentation
COMMENT ON COLUMN public.payments.membership_id IS 'Reference to members table for SailPass subscription payments';
COMMENT ON COLUMN public.payments.payment_type IS 'Type of payment: booking or subscription';
COMMENT ON COLUMN public.payments.booking_id IS 'Reference to bookings table for booking payments (nullable for subscription payments)';
COMMENT ON COLUMN public.bookings.sailpass_member_id IS 'Reference to members table if booking used SailPass discount';
COMMENT ON COLUMN public.bookings.sailpass_discount_amount IS 'Amount of discount applied from SailPass membership';
