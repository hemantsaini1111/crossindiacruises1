-- Create SailPass Member for indrajit@admin.com
-- This script creates a test member linked to an existing user account

DO $$
DECLARE
    target_user_id uuid;
    new_member_id text;
    expires_date timestamp with time zone;
BEGIN
    -- Find user by email
    SELECT id INTO target_user_id
    FROM auth.users
    WHERE email = 'indrajit@admin.com';
    
    IF target_user_id IS NULL THEN
        RAISE EXCEPTION 'User with email indrajit@admin.com not found';
    END IF;
    
    -- Check if member already exists
    IF EXISTS (
        SELECT 1 FROM public.members 
        WHERE user_id = target_user_id 
        AND status = 'active'
    ) THEN
        RAISE NOTICE 'Member already exists for user indrajit@admin.com';
        RETURN;
    END IF;
    
    -- Generate member ID (format: SP-{TIER}-{YYYYMMDD}-{SEQUENCE})
    new_member_id := 'SP-PRIV-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-0001';
    
    -- Calculate expiration date (1 year from now)
    expires_date := NOW() + INTERVAL '1 year';
    
    -- Create member record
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
    ) VALUES (
        target_user_id,
        'privilege', -- Can be changed to 'signature' or 'elite'
        new_member_id,
        'active',
        NOW(),
        expires_date,
        'Indrajit', -- Update with actual name if needed
        'indrajit@admin.com',
        '+911234567890', -- Update with actual phone if needed
        NULL -- Update with actual DOB if needed
    );
    
    RAISE NOTICE 'Member created successfully!';
    RAISE NOTICE 'Member ID: %', new_member_id;
    RAISE NOTICE 'Tier: Privilege';
    RAISE NOTICE 'Status: Active';
    RAISE NOTICE 'Expires: %', expires_date;
    
END $$;

-- Verify the member was created
SELECT 
    m.id,
    m.member_id,
    m.tier,
    m.status,
    m.activated_at,
    m.expires_at,
    m.primary_name,
    m.primary_email,
    u.email as user_email
FROM public.members m
JOIN auth.users u ON m.user_id = u.id
WHERE u.email = 'indrajit@admin.com';
