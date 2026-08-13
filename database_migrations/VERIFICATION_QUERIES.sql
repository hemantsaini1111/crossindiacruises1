-- Verification Queries for SailPass Payment Support Migration
-- Run these queries after applying sailpass_payment_support.sql to verify the changes

-- 1. Check payments table structure
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'payments' 
ORDER BY ordinal_position;

-- 2. Check constraints on payments table
SELECT 
    conname AS constraint_name,
    contype AS constraint_type,
    pg_get_constraintdef(oid) AS constraint_definition
FROM pg_constraint 
WHERE conrelid = 'public.payments'::regclass
ORDER BY conname;

-- 3. Check indexes on payments table
SELECT 
    indexname,
    indexdef
FROM pg_indexes 
WHERE tablename = 'payments'
ORDER BY indexname;

-- 4. Check indexes on benefit_usage table
SELECT 
    indexname,
    indexdef
FROM pg_indexes 
WHERE tablename = 'benefit_usage'
ORDER BY indexname;

-- 5. Check indexes on members table
SELECT 
    indexname,
    indexdef
FROM pg_indexes 
WHERE tablename = 'members'
ORDER BY indexname;

-- 6. Check indexes on bookings table (SailPass related)
SELECT 
    indexname,
    indexdef
FROM pg_indexes 
WHERE tablename = 'bookings' 
AND indexdef LIKE '%sailpass%'
ORDER BY indexname;

-- 7. Test constraint: Try inserting a subscription payment (should work)
-- This should succeed if migration was applied correctly
-- Note: This will only work if there's at least one member in the members table
DO $$
DECLARE
    test_member_id uuid;
BEGIN
    -- Check if any members exist
    SELECT id INTO test_member_id FROM public.members LIMIT 1;
    
    IF test_member_id IS NOT NULL THEN
        -- Insert test subscription payment
        INSERT INTO public.payments (
            membership_id,
            amount,
            currency,
            provider,
            provider_order_id,
            provider_payment_id,
            provider_signature,
            status,
            method,
            payment_type
        ) VALUES (
            test_member_id,
            4999.00,
            'INR',
            'razorpay',
            'test_order_123',
            'test_payment_123',
            'test_signature_123',
            'captured',
            'razorpay',
            'subscription'
        ) ON CONFLICT DO NOTHING;
        
        RAISE NOTICE 'Test subscription payment inserted successfully';
    ELSE
        RAISE NOTICE 'Skipping subscription payment test: No members found in members table';
    END IF;
END $$;

-- 8. Test constraint: Try inserting payment with both booking_id and membership_id (should fail)
-- This should fail due to check constraint
DO $$
DECLARE
    test_booking_id uuid;
    test_member_id uuid;
BEGIN
    SELECT id INTO test_booking_id FROM public.bookings LIMIT 1;
    SELECT id INTO test_member_id FROM public.members LIMIT 1;
    
    IF test_booking_id IS NOT NULL AND test_member_id IS NOT NULL THEN
        BEGIN
            -- This should fail due to check constraint
            INSERT INTO public.payments (
                booking_id,
                membership_id,
                amount,
                currency,
                provider,
                payment_type
            ) VALUES (
                test_booking_id,
                test_member_id,
                1000.00,
                'INR',
                'razorpay',
                'booking'
            );
            RAISE EXCEPTION 'ERROR: Constraint check failed - payment with both booking_id and membership_id was allowed!';
        EXCEPTION
            WHEN check_violation THEN
                RAISE NOTICE '✓ Constraint working correctly: Payment with both booking_id and membership_id was rejected';
        END;
    ELSE
        RAISE NOTICE 'Skipping constraint test: Need both booking and member records';
    END IF;
END $$;

-- 9. Test constraint: Try inserting payment with neither booking_id nor membership_id (should fail)
DO $$
BEGIN
    BEGIN
        -- This should fail due to check constraint
        INSERT INTO public.payments (
            amount,
            currency,
            provider,
            payment_type
        ) VALUES (
            1000.00,
            'INR',
            'razorpay',
            'booking'
        );
        RAISE EXCEPTION 'ERROR: Constraint check failed - payment without booking_id or membership_id was allowed!';
    EXCEPTION
        WHEN check_violation THEN
            RAISE NOTICE '✓ Constraint working correctly: Payment without booking_id or membership_id was rejected';
    END;
END $$;

-- 10. Clean up test data (optional)
-- Uncomment to remove test payment:
-- DELETE FROM public.payments WHERE provider_order_id = 'test_order_123';
