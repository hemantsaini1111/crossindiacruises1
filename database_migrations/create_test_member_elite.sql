-- Create Elite SailPass Member for indrajit@admin.com
-- This script creates an Elite tier member (highest tier with 15% discount)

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
        RAISE NOTICE 'Updating to Elite tier...';
        
        -- Update existing member to Elite tier
        UPDATE public.members
        SET 
            tier = 'elite',
            updated_at = NOW()
        WHERE user_id = target_user_id 
        AND status = 'active';
        
        RAISE NOTICE 'Member updated to Elite tier';
        RETURN;
    END IF;
    
    -- Generate member ID (format: SP-{TIER}-{YYYYMMDD}-{SEQUENCE})
    new_member_id := 'SP-ELIT-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-0001';
    
    -- Calculate expiration date (1 year from now)
    expires_date := NOW() + INTERVAL '1 year';
    
    -- Create Elite member record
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
        'elite', -- Elite tier with 15% discount
        new_member_id,
        'active',
        NOW(),
        expires_date,
        'Indrajit',
        'indrajit@admin.com',
        '+911234567890',
        NULL
    );
    
    RAISE NOTICE 'Elite Member created successfully!';
    RAISE NOTICE 'Member ID: %', new_member_id;
    RAISE NOTICE 'Tier: Elite (15%% discount)';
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
    u.email as user_email,
    CASE 
        WHEN m.tier = 'elite' THEN '15% discount on cruises'
        WHEN m.tier = 'privilege' THEN '10% discount on cruises'
        WHEN m.tier = 'signature' THEN '10% discount on cruises'
    END as benefits
FROM public.members m
JOIN auth.users u ON m.user_id = u.id
WHERE u.email = 'indrajit@admin.com';
