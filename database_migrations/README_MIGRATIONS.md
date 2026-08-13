# Database Migrations

This directory contains SQL migration files for updating the database schema.

## Migration Files

### sailpass_payment_support.sql
**Date:** 2026-02-19  
**Purpose:** Adds support for SailPass subscription payments in the payments table

**Changes:**
- Adds `membership_id` column to `payments` table for subscription payments
- Adds `payment_type` column to distinguish between booking and subscription payments
- Adds foreign key constraint for `membership_id` → `members.id`
- Adds check constraint to ensure either `booking_id` or `membership_id` is present
- Creates indexes for better query performance

**To Apply:**
```sql
-- Run the migration file in your Supabase SQL editor
\i database_migrations/sailpass_payment_support.sql
```

## Running Migrations

### Via Supabase Dashboard
1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Copy and paste the migration SQL
4. Run the query

### Via Supabase CLI
```bash
supabase db push
```

## Verification

After running the migration, verify the changes:

```sql
-- Check payments table structure
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'payments' 
ORDER BY ordinal_position;

-- Check constraints
SELECT conname, contype, pg_get_constraintdef(oid) 
FROM pg_constraint 
WHERE conrelid = 'public.payments'::regclass;

-- Check indexes
SELECT indexname, indexdef 
FROM pg_indexes 
WHERE tablename = 'payments';
```
