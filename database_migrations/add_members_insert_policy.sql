-- Add RLS policy to allow authenticated users to insert their own memberships
-- This policy allows users to create a membership where user_id matches their auth.uid()

CREATE POLICY "Users can insert own membership"
ON public.members
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Also add policy for family_members insert
-- Users can insert family members for their own memberships
CREATE POLICY "Users can insert own family members"
ON public.family_members
FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM members m
        WHERE m.id = family_members.member_id
        AND m.user_id = auth.uid()
    )
);
