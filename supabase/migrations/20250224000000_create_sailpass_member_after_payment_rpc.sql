-- SailPass: create membership after payment via RPC (no Edge Function).
-- Verifies Razorpay signature using secret from Vault, then inserts members + payments.
-- Requires: store Razorpay key secret in Vault with name 'razorpay_key_secret'.

-- pgcrypto for HMAC-SHA256 (Razorpay signature). Supabase often has it in extensions schema.
DO $$ BEGIN CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions; EXCEPTION WHEN OTHERS THEN CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA public; END $$;

CREATE OR REPLACE FUNCTION public.create_sailpass_member_after_payment(
  p_razorpay_payment_id text,
  p_razorpay_order_id text,
  p_razorpay_signature text,
  p_user_id uuid,
  p_tier text,
  p_primary_name text,
  p_primary_email text,
  p_primary_phone text,
  p_primary_dob date DEFAULT NULL,
  p_amount_paid numeric DEFAULT 0,
  p_currency text DEFAULT 'INR',
  p_spouse_name text DEFAULT NULL,
  p_spouse_dob text DEFAULT NULL,
  p_children jsonb DEFAULT '[]'::jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_secret text;
  v_expected_sig text;
  v_tier_lower text;
  v_existing_membership_id uuid;
  v_member_id text;
  v_valid_from timestamptz;
  v_valid_until timestamptz;
  v_new_row public.members;
  v_child jsonb;
  v_result jsonb;
  v_allowed_tiers text[] := ARRAY['signature','privilege','elite'];
BEGIN
  -- 1. Validate inputs
  IF p_razorpay_payment_id IS NULL OR p_razorpay_payment_id = '' OR
     p_razorpay_order_id IS NULL OR p_razorpay_order_id = '' OR
     p_razorpay_signature IS NULL OR p_razorpay_signature = '' OR
     p_user_id IS NULL OR p_tier IS NULL OR p_primary_name IS NULL OR
     p_primary_email IS NULL OR p_primary_phone IS NULL THEN
    RAISE EXCEPTION 'Missing required fields';
  END IF;

  v_tier_lower := lower(trim(p_tier));
  IF NOT (v_tier_lower = ANY(v_allowed_tiers)) THEN
    RAISE EXCEPTION 'Invalid tier: %. Allowed: signature, privilege, elite', p_tier;
  END IF;

  IF p_amount_paid IS NULL OR p_amount_paid <= 0 THEN
    RAISE EXCEPTION 'Invalid amount_paid';
  END IF;

  -- 2. Get Razorpay secret from Vault (add in Dashboard: Vault → Create secret, name = razorpay_key_secret)
  SELECT decrypted_secret INTO v_secret
  FROM vault.decrypted_secrets
  WHERE name = 'razorpay_key_secret'
  LIMIT 1;

  IF v_secret IS NULL OR v_secret = '' THEN
    RAISE EXCEPTION 'Server configuration error: Razorpay secret not found in Vault. Add secret with name razorpay_key_secret.';
  END IF;

  -- 3. Verify Razorpay signature (pgcrypto hmac)
  v_expected_sig := encode(hmac(p_razorpay_order_id || '|' || p_razorpay_payment_id, v_secret, 'sha256'), 'hex');
  IF v_expected_sig IS NULL OR v_expected_sig != p_razorpay_signature THEN
    RAISE EXCEPTION 'Invalid payment signature';
  END IF;

  -- 4. Idempotency: already paid?
  SELECT membership_id INTO v_existing_membership_id
  FROM public.payments
  WHERE provider_payment_id = p_razorpay_payment_id AND payment_type = 'subscription'
  LIMIT 1;

  IF v_existing_membership_id IS NOT NULL THEN
    SELECT to_jsonb(m) INTO v_result FROM public.members m WHERE id = v_existing_membership_id;
    RETURN v_result;
  END IF;

  -- 5. Create member row
  v_valid_from := now();
  v_valid_until := v_valid_from + interval '1 year';
  v_member_id := 'SP-' || upper(left(v_tier_lower, 4)) || to_char(v_valid_from, 'YYYYMMDD') || right(floor(extract(epoch from now()) * 1000)::text, 4);

  INSERT INTO public.members (
    user_id, tier, member_id, status, activated_at, expires_at,
    primary_name, primary_email, primary_phone, primary_dob
  )
  VALUES (
    p_user_id, v_tier_lower, v_member_id, 'active', v_valid_from, v_valid_until,
    trim(p_primary_name), trim(p_primary_email), trim(p_primary_phone), p_primary_dob
  )
  RETURNING * INTO v_new_row;

  -- 6. Family members (spouse)
  IF p_spouse_name IS NOT NULL AND trim(p_spouse_name) != '' THEN
    INSERT INTO public.family_members (member_id, role, name, date_of_birth)
    VALUES (v_new_row.id, 'spouse', trim(p_spouse_name), nullif(trim(p_spouse_dob), ''));
  END IF;

  -- 7. Family members (children)
  FOR v_child IN SELECT * FROM jsonb_array_elements(p_children)
  LOOP
    IF v_child->>'name' IS NOT NULL AND trim(v_child->>'name') != '' THEN
      INSERT INTO public.family_members (member_id, role, name, date_of_birth)
      VALUES (v_new_row.id, 'child', trim(v_child->>'name'), nullif(trim(v_child->>'date_of_birth'), ''));
    END IF;
  END LOOP;

  -- 8. Record payment
  INSERT INTO public.payments (
    membership_id, amount, currency, provider,
    provider_order_id, provider_payment_id, provider_signature,
    status, method, payment_type
  )
  VALUES (
    v_new_row.id, p_amount_paid, coalesce(nullif(trim(p_currency), ''), 'INR'), 'razorpay',
    p_razorpay_order_id, p_razorpay_payment_id, p_razorpay_signature,
    'captured', 'razorpay', 'subscription'
  );

  RETURN to_jsonb(v_new_row);
END;
$$;

-- Allow anon and authenticated to call (signature verification protects abuse)
GRANT EXECUTE ON FUNCTION public.create_sailpass_member_after_payment TO anon;
GRANT EXECUTE ON FUNCTION public.create_sailpass_member_after_payment TO authenticated;

COMMENT ON FUNCTION public.create_sailpass_member_after_payment IS 'Creates SailPass membership after verifying Razorpay payment. Uses Vault secret razorpay_key_secret.';
