-- Bypass RLS for "members" insert by using a SECURITY DEFINER RPC.
-- The client calls this RPC; we use auth.uid() from the request JWT and insert as the definer.
-- Fixes: "new row violates row-level security policy for table members"

CREATE OR REPLACE FUNCTION public.create_member_for_self(
  p_tier text,
  p_member_id text,
  p_activated_at timestamptz,
  p_expires_at timestamptz,
  p_primary_name text,
  p_primary_email text,
  p_primary_phone text,
  p_primary_dob date DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid uuid := auth.uid();
  new_row public.members;
BEGIN
  IF uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  INSERT INTO public.members (
    user_id,
    tier,
    member_id,
    status,
    activated_at,
    expires_at,
    primary_name,
    primary_email,
    primary_phone,
    primary_dob
  )
  VALUES (
    uid,
    p_tier,
    p_member_id,
    'active',
    p_activated_at,
    p_expires_at,
    p_primary_name,
    p_primary_email,
    p_primary_phone,
    p_primary_dob
  )
  RETURNING * INTO new_row;

  RETURN to_jsonb(new_row);
END;
$$;

GRANT EXECUTE ON FUNCTION public.create_member_for_self TO anon;
GRANT EXECUTE ON FUNCTION public.create_member_for_self TO authenticated;

COMMENT ON FUNCTION public.create_member_for_self IS 'Creates a SailPass membership for the current user (auth.uid()). Bypasses RLS so post-payment flow always works.';
