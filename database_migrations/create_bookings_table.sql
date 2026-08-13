-- =====================================================
-- Bookings Table Migration
-- =====================================================
-- Creates the core bookings table used for:
-- - Itinerary reservations
-- - My Bookings listing
-- - Payment records (via public.payments.booking_id FK)
--
-- This schema is aligned with:
-- - src/types/booking.ts (BookingRow / Booking)
-- - database_migrations/create_payments_table.sql
-- =====================================================

-- Create bookings table if it does not exist
create table if not exists public.bookings (
    -- Primary key
    id uuid primary key default gen_random_uuid(),

    -- Itinerary reference (matches BookingRow.itinerary_id / itinerary_name)
    itinerary_id text not null,
    itinerary_name text not null,

    -- Customer contact information
    customer_name text not null,
    customer_email text not null,
    customer_phone text not null,

    -- Journey and passenger details
    journey_date date not null,
    passengers jsonb not null,              -- Array of Passenger objects (see src/types/booking.ts)
    total_passengers integer not null,

    -- Primary contact details (structured JSON)
    primary_contact_details jsonb not null, -- { gender, dob, nationality, address, idType, idNumber, idExpiry }

    -- Additional info
    special_requests text,
    medical_info text,
    dietary_preference text,

    -- Payment information
    payment_method text not null default 'cash' check (payment_method in ('online', 'cash')),
    payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'failed', 'refunded')),

    -- Booking lifecycle status
    booking_status text not null default 'pending' check (booking_status in ('pending', 'confirmed', 'cancelled', 'completed')),

    -- Amount and currency
    total_amount numeric not null,
    currency text not null default 'INR',

    -- Optional transaction reference (for online payments / reconciliations)
    transaction_id text,

    -- Auth linkage (nullable to allow guest bookings if needed)
    user_id uuid references auth.users (id) on delete set null,

    -- Human-friendly booking reference (used in UI & confirmations)
    booking_reference text unique,

    -- Timestamps
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- =====================================================
-- Triggers
-- =====================================================

-- Keep updated_at in sync on changes
create or replace function public.set_bookings_updated_at()
returns trigger as $$
begin
    new.updated_at = now();
    return new;
end;
$$ language plpgsql;

drop trigger if exists set_bookings_updated_at on public.bookings;
create trigger set_bookings_updated_at
    before update on public.bookings
    for each row
    execute function public.set_bookings_updated_at();

-- =====================================================
-- Indexes
-- =====================================================

-- Fast lookups by user / date / status
create index if not exists idx_bookings_user_id
    on public.bookings (user_id);

create index if not exists idx_bookings_journey_date
    on public.bookings (journey_date);

create index if not exists idx_bookings_status
    on public.bookings (booking_status);

create index if not exists idx_bookings_customer_email
    on public.bookings (customer_email)
    where customer_email is not null;

-- =====================================================
-- Row Level Security (RLS)
-- =====================================================

alter table public.bookings enable row level security;

-- Drop any existing policies with same names to keep migration idempotent
drop policy if exists "Admins can view all bookings" on public.bookings;
drop policy if exists "Users can view own bookings" on public.bookings;
drop policy if exists "Users can insert bookings" on public.bookings;
drop policy if exists "Users can update own bookings" on public.bookings;

-- Admins (profiles.role = 'admin') can view all bookings
create policy "Admins can view all bookings"
    on public.bookings
    for select
    using (
        auth.role() = 'authenticated'
        and exists (
            select 1
            from public.profiles p
            where p.id = auth.uid()
              and p.role = 'admin'
        )
    );

-- Standard users can see their own bookings (based on user_id)
create policy "Users can view own bookings"
    on public.bookings
    for select
    using (
        auth.role() = 'authenticated'
        and user_id = auth.uid()
    );

-- Authenticated users can insert bookings for themselves
create policy "Users can insert bookings"
    on public.bookings
    for insert
    with check (
        auth.role() = 'authenticated'
        and user_id = auth.uid()
    );

-- Authenticated users can update their own bookings (e.g. cancellations)
create policy "Users can update own bookings"
    on public.bookings
    for update
    using (
        auth.role() = 'authenticated'
        and user_id = auth.uid()
    )
    with check (
        auth.role() = 'authenticated'
        and user_id = auth.uid()
    );

-- Note:
-- - Guest / unauthenticated bookings can still be supported by inserting
--   records with user_id = NULL from a trusted backend or service role key.
-- - Frontend code currently uses localStorage for bookings; this table
--   is designed to match existing TypeScript types and payment FK usage
--   without requiring any frontend changes.

-- =====================================================
-- Migration Complete
-- =====================================================

