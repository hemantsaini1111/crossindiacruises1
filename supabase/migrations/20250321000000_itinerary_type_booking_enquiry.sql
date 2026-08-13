-- Itinerary availability: always_available (pay online) vs limited (enquiry / pay at dock)
-- Bookings: booking_kind direct vs enquiry

ALTER TABLE public.itineraries
ADD COLUMN IF NOT EXISTS itinerary_type text NOT NULL DEFAULT 'always_available'
  CHECK (itinerary_type IN ('always_available', 'limited'));

UPDATE public.itineraries SET itinerary_type = 'always_available' WHERE itinerary_type IS NULL;

ALTER TABLE public.bookings
ADD COLUMN IF NOT EXISTS booking_kind text NOT NULL DEFAULT 'direct'
  CHECK (booking_kind IN ('direct', 'enquiry'));

UPDATE public.bookings SET booking_kind = 'direct' WHERE booking_kind IS NULL;

-- Allow pay_at_dock as payment method (limited / enquiry flow)
ALTER TABLE public.bookings DROP CONSTRAINT IF EXISTS bookings_payment_method_check;
ALTER TABLE public.bookings
ADD CONSTRAINT bookings_payment_method_check
  CHECK (payment_method IN ('online', 'cash', 'pay_at_dock'));

-- Recreate create_booking RPC to persist booking_kind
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
        sailpass_member_id, sailpass_discount_amount, first_booking_discount_amount,
        booking_kind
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
        (p_booking_data->>'first_booking_discount_amount')::NUMERIC,
        COALESCE(p_booking_data->>'booking_kind', 'direct')
    )
    RETURNING * INTO v_booking;

    RETURN v_booking;
END;
$$;
