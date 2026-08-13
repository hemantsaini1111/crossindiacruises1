-- Create a table for tracking payments via Razorpay (or other gateways)
create table if not exists public.payments (
  id uuid default gen_random_uuid() primary key,
  booking_id uuid references public.bookings(id) on delete cascade not null,
  amount numeric not null,
  currency text default 'INR',
  provider text default 'razorpay',
  provider_order_id text, -- razorpay_order_id
  provider_payment_id text, -- razorpay_payment_id
  provider_signature text, -- razorpay_signature
  status text default 'created', -- created, authorized, captured, failed, refunded
  method text, -- card, upi, wallet, etc.
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Enable RLS
alter table public.payments enable row level security;

-- Policies
-- Admin can view all payments
create policy "Admins can view all payments"
  on public.payments for select
  using (
    auth.role() = 'authenticated' and 
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
      and profiles.role = 'admin'
    )
  );

-- Users can view their own payments (via booking ownership)
create policy "Users can view own payments"
  on public.payments for select
  using (
    auth.uid() in (
      select user_id from public.bookings where id = payments.booking_id
    )
  );

-- Allow authenticated users (or anon if flow requires) to create payment records
-- Usually backend creates the order, but for client-driven flows:
create policy "Anyone can insert payments"
  on public.payments for insert
  with check (true);

-- Allow updating if you own the booking (e.g. adding payment_id after success)
create policy "Users can update own payments"
  on public.payments for update
  using (
    auth.uid() in (
      select user_id from public.bookings where id = payments.booking_id
    )
  );
