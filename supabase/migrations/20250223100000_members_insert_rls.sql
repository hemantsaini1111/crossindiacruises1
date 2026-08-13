-- Fix: "new row violates row-level security policy for table members"
-- Run this in Supabase Dashboard → SQL Editor (production) if the error persists.
-- Authenticated users must be able to INSERT their own row (user_id = auth.uid())
-- and SELECT it back (required for .insert().select().single() after payment).

-- 1) members: INSERT + SELECT for own row
-- Policy for "authenticated" role (normal case). Also add "public" so that when the
-- request is made with the anon key but a valid JWT (e.g. right after signUp),
-- auth.uid() is set and the insert is allowed; anon with no JWT still cannot insert
-- because (auth.uid() = user_id) fails when auth.uid() is null.
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can insert own membership" ON public.members;
CREATE POLICY "Users can insert own membership"
ON public.members
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Public insert own membership" ON public.members;
CREATE POLICY "Public insert own membership"
ON public.members
FOR INSERT
TO public
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can select own membership" ON public.members;
CREATE POLICY "Users can select own membership"
ON public.members
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- 2) family_members: INSERT when parent membership belongs to current user
ALTER TABLE public.family_members ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can insert own family members" ON public.family_members;
CREATE POLICY "Users can insert own family members"
ON public.family_members
FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.members m
        WHERE m.id = family_members.member_id
        AND m.user_id = auth.uid()
    )
);

DROP POLICY IF EXISTS "Users can select own family members" ON public.family_members;
CREATE POLICY "Users can select own family members"
ON public.family_members
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.members m
        WHERE m.id = family_members.member_id
        AND m.user_id = auth.uid()
    )
);
