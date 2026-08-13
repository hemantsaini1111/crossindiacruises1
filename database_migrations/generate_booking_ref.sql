-- Migration: Add Booking Reference Generation
-- Function to generate a random alphanumeric string with a prefix
-- Example: CIC-9X2YA

create or replace function public.generate_booking_reference()
returns text as $$
declare
  chars text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; -- Excludes I, 1, O, 0 to avoid confusion
  result text := 'CIC-';
  i integer;
  is_unique boolean := false;
  new_ref text;
begin
  -- Loop until a unique reference is found (though collision probability is low)
  while not is_unique loop
    new_ref := result;
    for i in 1..6 loop
      new_ref := new_ref || substr(chars, floor(random() * length(chars) + 1)::int, 1);
    end loop;

    -- Check if it exists
    if not exists (select 1 from public.bookings where booking_reference = new_ref) then
      is_unique := true;
    end if;
  end loop;

  return new_ref;
end;
$$ language plpgsql;

-- Trigger to automatically set booking_reference on insert
create or replace function public.set_booking_reference()
returns trigger as $$
begin
  if new.booking_reference is null then
    new.booking_reference := public.generate_booking_reference();
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_booking_reference_trigger on public.bookings;
create trigger set_booking_reference_trigger
  before insert on public.bookings
  for each row
  execute function public.set_booking_reference();
