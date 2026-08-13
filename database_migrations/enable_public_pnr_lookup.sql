-- =====================================================
-- Enable Public PNR Lookup
-- =====================================================
-- This migration allows anyone (including unauthenticated users)
-- to look up bookings using their PNR number
-- =====================================================

-- Ensure RLS is enabled on bookings table
alter table public.bookings enable row level security;

-- Drop existing policy if it exists (for idempotency)
drop policy if exists "Allow public PNR lookup" on public.bookings;

-- Create RLS policy that allows anyone to SELECT bookings by PNR
-- This allows unauthenticated users to look up their booking using PNR
create policy "Allow public PNR lookup"
on public.bookings
for select
to public
using (pnr is not null);

-- =====================================================
-- Alternative: Database Function Approach (if RLS policy doesn't work)
-- =====================================================
-- If the RLS policy approach doesn't work due to other policies,
-- you can use this function instead. Update bookingService.getByPNR()
-- to call this function via RPC.

-- create or replace function public.get_booking_by_pnr(pnr_code text)
-- returns jsonb
-- language plpgsql
-- security definer
-- set search_path = public
-- as $$
-- declare
--     result jsonb;
-- begin
--     select to_jsonb(b.*) into result
--     from public.bookings b
--     where b.pnr = upper(trim(pnr_code))
--     limit 1;
--     
--     return result;
-- end;
-- $$;

-- grant execute on function public.get_booking_by_pnr(text) to anon;
-- grant execute on function public.get_booking_by_pnr(text) to authenticated;

-- =====================================================
-- Migration Complete
-- =====================================================
-- Now anyone (including unauthenticated users) can query bookings by PNR
-- Example: SELECT * FROM bookings WHERE pnr = 'BT01-250115-001';
-- =====================================================
