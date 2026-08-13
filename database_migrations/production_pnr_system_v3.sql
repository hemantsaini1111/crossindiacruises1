-- =============================================================================
-- Production-Grade PNR Generation System (v3) - COMPREHENSIVE CATEGORY MAPPING
-- =============================================================================

BEGIN;

-- 1) PREPARE ITINERARIES TABLE (Safe Reset)
ALTER TABLE public.itineraries ADD COLUMN IF NOT EXISTS product_code TEXT;
ALTER TABLE public.itineraries ALTER COLUMN product_code DROP NOT NULL;
ALTER TABLE public.itineraries DROP CONSTRAINT IF EXISTS itineraries_product_code_key;
UPDATE public.itineraries SET product_code = NULL;

-- 2) RE-ASSIGN CODES BASED ON COMPREHENSIVE CATEGORY MAPPING
DO $$
DECLARE
    r RECORD;
    v_prefix TEXT;
    v_num INT;
BEGIN
    FOR r IN (SELECT id, category FROM public.itineraries ORDER BY id ASC) LOOP
        -- Comprehensive Prefix Mapping
        v_prefix := CASE 
            WHEN TRIM(r.category) ILIKE 'Cruises' THEN 'CC'
            WHEN TRIM(r.category) ILIKE 'Houseboat' OR TRIM(r.category) ILIKE 'House Boat' THEN 'HB'
            WHEN TRIM(r.category) ILIKE 'Yachts' OR TRIM(r.category) ILIKE 'Yacht' OR TRIM(r.category) ILIKE 'Yatches' THEN 'YY'
            WHEN TRIM(r.category) ILIKE 'Tour Packages' OR TRIM(r.category) ILIKE 'Tour Package' THEN 'TP'
            WHEN TRIM(r.category) ILIKE 'Boat Tours' OR TRIM(r.category) ILIKE 'Boat Tour' THEN 'BT'
            WHEN TRIM(r.category) ILIKE 'Land Tours' OR TRIM(r.category) ILIKE 'Land Tour' THEN 'LT'
            WHEN TRIM(r.category) ILIKE 'Expeditions' OR TRIM(r.category) ILIKE 'Expedition' THEN 'EX'
            WHEN TRIM(r.category) ILIKE 'Day Trips' OR TRIM(r.category) ILIKE 'Day Trip' THEN 'DT'
            WHEN TRIM(r.category) ILIKE 'Water Sports' OR TRIM(r.category) ILIKE 'Water Sport' OR TRIM(r.category) ILIKE 'WaterSport' THEN 'WS'
            WHEN TRIM(r.category) ILIKE 'Corporate' THEN 'CP'
            ELSE 'ZZ' -- Universal Fallback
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

-- 3) ENFORCE CONSTRAINTS
ALTER TABLE public.itineraries ALTER COLUMN product_code SET NOT NULL;
ALTER TABLE public.itineraries ADD CONSTRAINT itineraries_product_code_key UNIQUE (product_code);

-- 4) AUTO-ASSIGNMENT TRIGGER FOR NEW ITINERARIES
CREATE OR REPLACE FUNCTION public.tr_auto_assign_itinerary_product_code()
RETURNS TRIGGER AS $$
DECLARE
    v_prefix TEXT;
    v_max_num INT;
BEGIN
    IF NEW.product_code IS NULL THEN
        -- Standardized Prefix Selection
        v_prefix := CASE 
            WHEN TRIM(NEW.category) ILIKE 'Cruises' THEN 'CC'
            WHEN TRIM(NEW.category) ILIKE 'Houseboat' OR TRIM(NEW.category) ILIKE 'House Boat' THEN 'HB'
            WHEN TRIM(NEW.category) ILIKE 'Yachts' OR TRIM(NEW.category) ILIKE 'Yacht' OR TRIM(NEW.category) ILIKE 'Yatches' THEN 'YY'
            WHEN TRIM(NEW.category) ILIKE 'Tour Packages' OR TRIM(NEW.category) ILIKE 'Tour Package' THEN 'TP'
            WHEN TRIM(NEW.category) ILIKE 'Boat Tours' OR TRIM(NEW.category) ILIKE 'Boat Tour' THEN 'BT'
            WHEN TRIM(NEW.category) ILIKE 'Land Tours' OR TRIM(NEW.category) ILIKE 'Land Tour' THEN 'LT'
            WHEN TRIM(NEW.category) ILIKE 'Expeditions' OR TRIM(NEW.category) ILIKE 'Expedition' THEN 'EX'
            WHEN TRIM(NEW.category) ILIKE 'Day Trips' OR TRIM(NEW.category) ILIKE 'Day Trip' THEN 'DT'
            WHEN TRIM(NEW.category) ILIKE 'Water Sports' OR TRIM(NEW.category) ILIKE 'Water Sport' OR TRIM(NEW.category) ILIKE 'WaterSport' THEN 'WS'
            WHEN TRIM(NEW.category) ILIKE 'Corporate' THEN 'CP'
            ELSE 'ZZ'
        END;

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


-- 5) PREPARE BOOKINGS TABLE
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS product_code TEXT;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS pnr TEXT;
ALTER TABLE public.bookings ALTER COLUMN product_code DROP DEFAULT;
ALTER TABLE public.bookings DROP CONSTRAINT IF EXISTS bookings_pnr_key;
ALTER TABLE public.bookings ADD CONSTRAINT bookings_pnr_key UNIQUE (pnr);


-- 6) PNR GENERATION TRIGGER FUNCTION (Daily Resetter)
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
    SELECT product_code INTO v_product_code
    FROM public.itineraries
    WHERE slug = NEW.itinerary_id;

    IF v_product_code IS NULL THEN
        RAISE EXCEPTION 'Product code not found for itinerary %', NEW.itinerary_id;
    END IF;

    -- Atomic increment or Reset daily counter
    INSERT INTO public.pnr_counters (product_code, pnr_date, counter)
    VALUES (v_product_code, CURRENT_DATE, 1)
    ON CONFLICT (product_code, pnr_date)
    DO UPDATE SET counter = pnr_counters.counter + 1
    RETURNING counter INTO v_new_counter;

    v_yy := TO_CHAR(CURRENT_DATE, 'YY');
    v_mm := TO_CHAR(CURRENT_DATE, 'MM');
    v_dd := TO_CHAR(CURRENT_DATE, 'DD');
    v_seq := LPAD(v_new_counter::TEXT, 3, '0');

    -- Result format: [CC01]-[YYMMDD]-[XXX]
    NEW.product_code := v_product_code;
    NEW.pnr := v_product_code || '-' || v_yy || v_mm || v_dd || '-' || v_seq;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS tr_generate_pnr_on_insert ON public.bookings;
CREATE TRIGGER tr_generate_pnr_on_insert
BEFORE INSERT ON public.bookings
FOR EACH ROW
EXECUTE FUNCTION public.generate_pnr_for_booking();


-- 7) SECURE BOOKING RPC
CREATE OR REPLACE FUNCTION public.create_booking(p_booking_data JSONB)
RETURNS public.bookings
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_booking public.bookings;
BEGIN
    INSERT INTO public.bookings (
        itinerary_id, itinerary_name, customer_name, customer_email, 
        customer_phone, journey_date, passengers, total_passengers, 
        primary_contact_details, special_requests, medical_info, 
        dietary_preference, payment_method, payment_status, 
        booking_status, transaction_id, total_amount, currency, user_id, 
        sailpass_member_id, sailpass_discount_amount, first_booking_discount_amount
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

COMMIT;
