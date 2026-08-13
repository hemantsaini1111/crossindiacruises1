# Database Migration Summary: SailPass Payment Support

## Overview
This migration adds support for SailPass subscription payments in the `payments` table, allowing the system to track both booking payments and subscription payments separately.

## Changes Made

### 1. Payments Table Updates
- **Made `booking_id` nullable**: Required to support subscription payments that don't have a booking
- **Added `membership_id` column**: References the `members` table for subscription payments
- **Added `payment_type` column**: Distinguishes between 'booking' and 'subscription' payment types
- **Added foreign key constraint**: `membership_id` → `members.id`
- **Added check constraint**: Ensures either `booking_id` OR `membership_id` is present (not both)

### 2. Performance Indexes
Created indexes for faster queries:
- `idx_payments_membership_id`: Fast lookups by membership
- `idx_payments_payment_type`: Filter payments by type
- `idx_benefit_usage_member_id`: Fast benefit usage queries
- `idx_benefit_usage_type_period`: Optimized benefit period queries
- `idx_members_user_id_status`: Fast membership status checks
- `idx_members_status_expires`: Membership expiration queries
- `idx_bookings_sailpass_member_id`: SailPass discount queries

### 3. Documentation
Added column comments for better database documentation.

## How to Apply

### Option 1: Supabase Dashboard (Recommended)
1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Open `database_migrations/sailpass_payment_support.sql`
4. Copy and paste the entire SQL script
5. Click **Run** to execute
6. Verify using `VERIFICATION_QUERIES.sql`

### Option 2: Supabase CLI
```bash
# Navigate to project directory
cd /path/to/crossindiacruise

# Apply migration
supabase db push

# Or run SQL file directly
psql -h your-db-host -U postgres -d postgres -f database_migrations/sailpass_payment_support.sql
```

## Verification Steps

After running the migration:

1. **Check table structure**:
   ```sql
   SELECT column_name, data_type, is_nullable 
   FROM information_schema.columns 
   WHERE table_name = 'payments';
   ```

2. **Verify constraints**:
   ```sql
   SELECT conname, pg_get_constraintdef(oid) 
   FROM pg_constraint 
   WHERE conrelid = 'public.payments'::regclass;
   ```

3. **Test subscription payment insert** (see `VERIFICATION_QUERIES.sql`)

## Rollback (If Needed)

If you need to rollback this migration:

```sql
-- Remove new columns
ALTER TABLE public.payments 
DROP COLUMN IF EXISTS membership_id,
DROP COLUMN IF EXISTS payment_type;

-- Make booking_id NOT NULL again
ALTER TABLE public.payments 
ALTER COLUMN booking_id SET NOT NULL;

-- Drop indexes
DROP INDEX IF EXISTS idx_payments_membership_id;
DROP INDEX IF EXISTS idx_payments_payment_type;
DROP INDEX IF EXISTS idx_benefit_usage_member_id;
DROP INDEX IF EXISTS idx_benefit_usage_type_period;
DROP INDEX IF EXISTS idx_members_user_id_status;
DROP INDEX IF EXISTS idx_members_status_expires;
DROP INDEX IF EXISTS idx_bookings_sailpass_member_id;
```

## Impact

### Before Migration
- ❌ Cannot record SailPass subscription payments
- ❌ `booking_id` is required for all payments
- ❌ No way to distinguish payment types

### After Migration
- ✅ Can record subscription payments separately
- ✅ `booking_id` is optional (for subscription payments)
- ✅ Clear distinction between booking and subscription payments
- ✅ Better query performance with new indexes
- ✅ Data integrity with check constraints

## Notes

- **Backward Compatible**: Existing booking payments will continue to work
- **Default Values**: Existing payments will have `payment_type = 'booking'` by default
- **No Data Loss**: This migration only adds columns and constraints, doesn't modify existing data
- **Safe to Run Multiple Times**: Uses `IF NOT EXISTS` and `IF EXISTS` checks

## Related Files

- `sailpass_payment_support.sql` - Main migration file
- `VERIFICATION_QUERIES.sql` - Verification queries
- `README_MIGRATIONS.md` - General migration documentation
