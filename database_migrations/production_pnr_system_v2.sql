-- =============================================================================
-- Production-Grade PNR Generation System (v2) - CUSTOM PRODUCT CODES
-- =============================================================================
-- This migration implements:
-- 1. Product codes at the itinerary level with specific mapping:
--    - Cruises -> CC + Number
--    - Houseboat -> HB + Number
--    - Tour Packages -> TP + Number
-- 2. Daily reset, product-independent counters
-- 3. Atomic counter updates with concurrency safety
-- 4. Secure backend-only booking insertion via RPC
-- 5. Automatic PNR formatting: [ProductCode]-[YYMMDD]-[XXX]
-- =============================================================================

BEGIN;

-- 1) PREPARE ITINERARIES TABLE
-- Add product_code column if it doesn't exist
ALTER TABLE public.itineraries ADD COLUMN IF NOT EXISTS product_code TEXT;

-- Reset all existing product codes to ensure clean re-assignment
UPDATE public.itineraries SET product_code = NULL;

-- 2) CLEANUP & RE-ASSIGNMENT LOGIC
-- Assign product codes based on category and creation order (ID)
DO $$
DECLARE
    r RECORD;
    v_prefix TEXT;
    v_num INT;
BEGIN
    FOR r IN (SELECT id, category FROM public.itineraries ORDER BY id ASC) LOOP
        v_prefix := CASE 
            WHEN r.category = 'Cruises' THEN 'CC'
            WHEN r.category = 'Houseboat' THEN 'HB'
            WHEN r.category = 'Tour Packages' THEN 'TP'
            ELSE 'XP' -- Backup prefix
        END;
        
        -- Get next number for this prefix
        SELECT COUNT(*) + 1 INTO v_num 
        FROM public.itineraries 
        WHERE product_code LIKE v_prefix || '%';
        
        UPDATE public.itineraries 
        SET product_code = v_prefix || LPAD(v_num::TEXT, 2, '0')
        WHERE id = r.id;
    END LOOP;
END $$;

-- Make it NOT NULL as per requirements
ALTER TABLE public.itineraries ALTER COLUMN product_code SET NOT NULL;
ALTER TABLE public.itineraries DROP CONSTRAINT IF EXISTS itineraries_product_code_key;
ALTER TABLE public.itineraries ADD CONSTRAINT itineraries_product_code_key UNIQUE (product_code);

-- 3) AUTO-ASSIGNMENT TRIGGER FOR NEW ITINERARIES
CREATE OR REPLACE FUNCTION public.tr_auto_assign_itinerary_product_code()
RETURNS TRIGGER AS $$
DECLARE
    v_prefix TEXT;
    v_max_num INT;
BEGIN
    IF NEW.product_code IS NULL THEN
        -- Map category to custom prefixes
        v_prefix := CASE 
            WHEN NEW.category = 'Cruises' THEN 'CC'
            WHEN NEW.category = 'Houseboat' THEN 'HB'
            WHEN NEW.category = 'Tour Packages' THEN 'TP'
            ELSE 'XP'
        END;

        -- Find the next available number for this prefix
        SELECT COALESCE(MAX(SUBSTRING(product_code FROM 3)::INT), 0) INTO v_max_num
        FROM public.itineraries
        WHERE product_code LIKE v_prefix || '%';

        NEW.product_code := v_prefix || LPAD((v_max_num + 1)::TEXT, 2, '0');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tr_auto_assign_product_code ON public.itineraries;
CREATE TRIGGER tr_auto_assign_product_code
BEFORE INSERT ON public.itineraries
FOR EACH ROW
EXECUTE FUNCTION public.tr_auto_assign_itinerary_product_code();


-- 4) PREPARE BOOKINGS TABLE
-- Ensure PNR and product_code columns exist
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS product_code TEXT;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS pnr TEXT;

-- Remove default 'UNKNOWN' from bookings.product_code
ALTER TABLE public.bookings ALTER COLUMN product_code DROP DEFAULT;

-- Ensure PNR is unique
ALTER TABLE public.bookings DROP CONSTRAINT IF EXISTS bookings_pnr_key;
ALTER TABLE public.bookings ADD CONSTRAINT bookings_pnr_key UNIQUE (pnr);


-- 5) CREATE PNR COUNTERS TABLE
CREATE TABLE IF NOT EXISTS public.pnr_counters (
    product_code TEXT NOT NULL,
    pnr_date DATE NOT NULL,
    counter INT NOT NULL DEFAULT 0,
    PRIMARY KEY (product_code, pnr_date)
);


-- 6) PNR GENERATION TRIGGER FUNCTION
CREATE OR REPLACE FUNCTION public.generate_pnr_for_booking()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_product_code TEXT;
    v_new_counter INT;
    v_yy TEXT;
    v_mm TEXT;
    v_dd TEXT;
    v_seq TEXT;
BEGIN
    -- 1. Fetch product_code from itineraries
    SELECT product_code INTO v_product_code
    FROM public.itineraries
    WHERE slug = NEW.itinerary_id;

    IF v_product_code IS NULL THEN
        RAISE EXCEPTION 'Product code not found for itinerary %', NEW.itinerary_id;
    END IF;

    -- 2. Atomic increment of daily counter per product
    INSERT INTO public.pnr_counters (product_code, pnr_date, counter)
    VALUES (v_product_code, CURRENT_DATE, 1)
    ON CONFLICT (product_code, pnr_date)
    DO UPDATE SET counter = pnr_counters.counter + 1
    RETURNING counter INTO v_new_counter;

    -- 3. Format components
    v_yy := TO_CHAR(CURRENT_DATE, 'YY');
    v_mm := TO_CHAR(CURRENT_DATE, 'MM');
    v_dd := TO_CHAR(CURRENT_DATE, 'DD');
    v_seq := LPAD(v_new_counter::TEXT, 3, '0');

    -- 4. Result: [ProductCode]-[YYMMDD]-[XXX]
    NEW.product_code := v_product_code;
    NEW.pnr := v_product_code || '-' || v_yy || v_mm || v_dd || '-' || v_seq;

    RETURN NEW;
END;
$$;

-- 7) CONFIGURE PNR TRIGGER
DROP TRIGGER IF EXISTS tr_generate_pnr_on_insert ON public.bookings;
CREATE TRIGGER tr_generate_pnr_on_insert
BEFORE INSERT ON public.bookings
FOR EACH ROW
EXECUTE FUNCTION public.generate_pnr_for_booking();


-- 8) SECURE BOOKING RPC
CREATE OR REPLACE FUNCTION public.create_booking(p_booking_data JSONB)
RETURNS public.bookings
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_booking public.bookings;
BEGIN
    INSERT INTO public.bookings (
        itinerary_id,
        itinerary_name,
        customer_name,
        customer_email,
        customer_phone,
        journey_date,
        passengers,
        total_passengers,
        primary_contact_details,
        special_requests,
        medical_info,
        dietary_preference,
        payment_method,
        payment_status,
        booking_status,
        transaction_id,
        total_amount,
        currency,
        user_id,
        sailpass_member_id,
        sailpass_discount_amount,
        first_booking_discount_amount
    )
    VALUES (
        p_booking_data->>'itinerary_id',
        p_booking_data->>'itinerary_name',
        p_booking_data->>'customer_name',
        p_booking_data->>'customer_email',
        p_booking_data->>'customer_phone',
        (p_booking_data->>'journey_date')::DATE,
        (p_booking_data->'passengers'),
        (p_booking_data->>'total_passengers')::INT,
        (p_booking_data->'primary_contact_details'),
        p_booking_data->>'special_requests',
        p_booking_data->>'medical_info',
        p_booking_data->>'dietary_preference',
        p_booking_data->>'payment_method',
        p_booking_data->>'payment_status',
        p_booking_data->>'booking_status',
        p_booking_data->>'transaction_id',
        (p_booking_data->>'total_amount')::NUMERIC,
        p_booking_data->>'currency',
        (p_booking_data->>'user_id')::UUID,
        (p_booking_data->>'sailpass_member_id')::UUID,
        (p_booking_data->>'sailpass_discount_amount')::NUMERIC,
        (p_booking_data->>'first_booking_discount_amount')::NUMERIC
    )
    RETURNING * INTO v_booking;

    RETURN v_booking;
END;
$$;


-- 9) UPDATE RLS POLICIES
DROP POLICY IF EXISTS "Users can insert bookings" ON public.bookings;
DROP POLICY IF EXISTS "Public can insert bookings" ON public.bookings;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

COMMIT;
