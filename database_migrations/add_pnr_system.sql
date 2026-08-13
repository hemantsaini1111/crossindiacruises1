-- =====================================================
-- PNR System Migration
-- =====================================================
-- Adds PNR generation system for bookings
-- Format: {product_code}-{YY}{MM}{DD}-{sequence}
-- Example: BT01-250209-001
-- Note: Date component (YYMMDD) uses the ORDER CREATION DATE, not journey date
-- =====================================================

-- 1) Add columns to bookings (if they don't exist)
alter table public.bookings
  add column if not exists product_code text not null default 'UNKNOWN',
  add column if not exists pnr text unique;

-- 2) Create PNR counter table (if not exists)
create table if not exists public.pnr_counters (
  product_code text not null,
  pnr_date date not null,
  counter int not null,
  primary key (product_code, pnr_date)
);

-- 3) Function to generate PNR on insert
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

-- 4) Trigger to call the function on insert
drop trigger if exists tr_generate_pnr_on_insert on public.bookings;

create trigger tr_generate_pnr_on_insert
before insert on public.bookings
for each row
when (NEW.pnr is null)
execute function public.generate_pnr_for_booking();

-- =====================================================
-- Migration Complete
-- =====================================================
