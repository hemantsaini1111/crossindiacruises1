-- 1. Enable pg_net extension if not already enabled
CREATE EXTENSION IF NOT EXISTS pg_net;

-- 2. Ensure confirmation_email_sent column exists on bookings table
ALTER TABLE public.bookings 
ADD COLUMN IF NOT EXISTS confirmation_email_sent boolean DEFAULT false;

-- 3. SQL function call_booking_email() to invoke the Edge Function
CREATE OR REPLACE FUNCTION public.call_booking_email()
RETURNS TRIGGER AS $$
DECLARE
  service_role_key TEXT;
  edge_function_url TEXT;
BEGIN
  -- Get Service Role Key from Vault (Recommended practice)
  -- The user should add the secret with name 'supabase_service_role_key' in Supabase Dashboard -> Vault
  SELECT decrypted_secret INTO service_role_key
  FROM vault.decrypted_secrets
  WHERE name = 'supabase_service_role_key'
  LIMIT 1;

  -- Default to a placeholder if not found, though it will fail the Edge Function validation
  IF service_role_key IS NULL THEN
    -- Fallback/Warning: You may want to log this or handle it
    service_role_key := 'MISSING_SERVICE_ROLE_KEY';
  END IF;

  edge_function_url := 'https://api.crossindiacruises.com/functions/v1/send-booking-confirmation';

  -- Trigger logic: 
  -- 1. payment_status becomes 'paid'
  -- 2. confirmation_email_sent is false
  IF (NEW.payment_status = 'paid' AND (OLD.payment_status IS NULL OR OLD.payment_status <> 'paid') AND (NEW.confirmation_email_sent = false OR NEW.confirmation_email_sent IS NULL)) THEN
    PERFORM
      net.http_post(
        url := edge_function_url,
        headers := jsonb_build_object(
          'Content-Type', 'application/json',
          'Authorization', 'Bearer ' || service_role_key
        ),
        body := jsonb_build_object('record', row_to_json(NEW))
      );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. SQL trigger that fires when payment_status becomes 'paid'
DROP TRIGGER IF EXISTS tr_on_booking_paid ON public.bookings;
CREATE TRIGGER tr_on_booking_paid
AFTER UPDATE ON public.bookings
FOR EACH ROW
EXECUTE FUNCTION public.call_booking_email();

COMMENT ON FUNCTION public.call_booking_email() IS 'Triggers the send-booking-confirmation Edge Function when a booking is paid. Requires supabase_service_role_key in Vault.';
