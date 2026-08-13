-- =====================================================
-- Update PNR Generation to Use Creation Date
-- =====================================================
-- This migration updates the PNR generation function to use
-- the order creation date instead of journey_date
-- =====================================================

-- Update the function to use current_date (order creation date)
create or replace function public.generate_pnr_for_booking()
returns trigger
language plpgsql
as $$
declare
  current_counter int;
  new_counter int;
  p_date date;
  yy text;
  mm text;
  dd text;
  seq text;
begin
  -- Use current date (when order is created) for PNR date component
  -- This ensures PNR reflects when the booking was made, not when the tour is scheduled
  p_date := current_date;

  -- Lock / update counter for this product + date
  select counter into current_counter
  from public.pnr_counters
  where product_code = NEW.product_code
    and pnr_date = p_date
  for update;

  if not found then
    new_counter := 1;
    insert into public.pnr_counters (product_code, pnr_date, counter)
    values (NEW.product_code, p_date, new_counter);
  else
    new_counter := current_counter + 1;
    update public.pnr_counters
    set counter = new_counter
    where product_code = NEW.product_code
      and pnr_date = p_date;
  end if;

  yy := to_char(p_date, 'YY');
  mm := to_char(p_date, 'MM');
  dd := to_char(p_date, 'DD');
  seq := lpad(new_counter::text, 3, '0');

  NEW.pnr := NEW.product_code || '-' || yy || mm || dd || '-' || seq;
  return NEW;
end;
$$;

-- =====================================================
-- Migration Complete
-- =====================================================
-- Note: Existing bookings will keep their old PNRs
-- Only new bookings will use the creation date in PNR
-- =====================================================
